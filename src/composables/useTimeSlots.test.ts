import { afterEach, assert, beforeEach, expect, it, vi } from 'vitest'
import { createApp, type App } from 'vue'
import { useTimeSlots } from './useTimeSlots'

const snapshot = [
  {
    id: 7,
    start_time: '2024-12-02T08:00:00Z',
    end_time: '2024-12-02T09:00:00Z',
    category: 'green',
    capacity: { current_capacity: 5, max_capacity: 50 },
  },
]
const update = { id: 7, currentCapacity: 28, category: 'red' }
const fetchSlots = vi.fn<typeof fetch>()

class FakeStream {
  static CLOSED = 2
  static current: FakeStream | undefined
  readyState = 0
  onopen: (() => void) | null = null
  onerror: (() => void) | null = null
  onmessage: ((event: MessageEvent<string>) => void) | null = null
  close = vi.fn()

  constructor() {
    FakeStream.current = this
  }

  send(data: string) {
    this.onmessage?.(new MessageEvent('message', { data }))
  }
}

let app: App | undefined

function mount() {
  let state: ReturnType<typeof useTimeSlots> | undefined
  app = createApp({
    setup() {
      state = useTimeSlots()
      return () => null
    },
  })
  app.mount(document.createElement('div'))
  assert.isDefined(state)
  return state
}

function unmount() {
  app?.unmount()
  app = undefined
}

async function openStream() {
  await vi.advanceTimersByTimeAsync(0)
  const stream = FakeStream.current
  assert.isDefined(stream)
  stream.onopen?.()
  return stream
}

beforeEach(() => {
  vi.useFakeTimers({ now: 10000 })
  fetchSlots.mockReset().mockImplementation(async () => Response.json(snapshot))
  vi.stubGlobal('fetch', fetchSlots)
  vi.stubGlobal('EventSource', FakeStream)
})

afterEach(() => {
  unmount()
  FakeStream.current = undefined
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('loads the snapshot before connecting and retries a failed request', async () => {
  fetchSlots.mockResolvedValueOnce(new Response(null, { status: 503 }))
  const state = mount()
  expect(state.loadState.value).toBe('loading')
  await vi.advanceTimersByTimeAsync(0)
  expect(state.loadState.value).toBe('error')
  expect(FakeStream.current).toBeUndefined()

  state.retry()
  await openStream()
  expect(state.loadState.value).toBe('ready')
  expect(state.slots.value[0]?.currentCapacity).toBe(5)
  expect(state.connectionStatus.value).toBe('live')
})

it('does not open a stream for an empty snapshot and allows a fresh load', async () => {
  fetchSlots.mockResolvedValueOnce(Response.json([]))
  const state = mount()
  await vi.advanceTimersByTimeAsync(0)
  expect(state.loadState.value).toBe('ready')
  expect(state.slots.value).toEqual([])
  expect(FakeStream.current).toBeUndefined()
  state.retry()
  await openStream()
  expect(state.slots.value).toHaveLength(1)
})

it('ignores invalid JSON and unknown IDs without reporting a change', async () => {
  const state = mount()
  const stream = await openStream()
  stream.send('{invalid')
  stream.send(JSON.stringify({ ...update, id: 99 }))
  expect(state.slots.value[0]?.currentCapacity).toBe(5)
  expect(state.lastEventReceivedAt.value).toBeNull()
  expect(state.latestChange.value).toBeNull()
  expect(state.highlightedSlotId.value).toBeNull()
})

it('records duplicate events without restarting the change highlight', async () => {
  const state = mount()
  const stream = await openStream()
  const receivedAt = Date.now()
  stream.send(JSON.stringify(update))
  expect(state.slots.value[0]).toMatchObject(update)
  expect(state.latestChange.value).toEqual({ slot: state.slots.value[0], receivedAt })
  vi.advanceTimersByTime(1499)
  stream.send(JSON.stringify(update))
  expect(state.lastEventReceivedAt.value).toBe(Date.now())
  expect(state.latestChange.value?.receivedAt).toBe(receivedAt)
  expect(state.highlightedSlotId.value).toBe(7)
  vi.advanceTimersByTime(1)
  expect(state.highlightedSlotId.value).toBeNull()
})

it('retains changes through native reconnection and replaces a closed stream on retry', async () => {
  const state = mount()
  const stream = await openStream()
  stream.send(JSON.stringify(update))
  stream.onerror?.()
  expect(state.connectionStatus.value).toBe('reconnecting')
  expect(state.slots.value[0]).toMatchObject(update)
  expect(stream.close).not.toHaveBeenCalled()
  stream.onopen?.()
  expect(state.connectionStatus.value).toBe('live')

  stream.readyState = FakeStream.CLOSED
  stream.onerror?.()
  expect(state.connectionStatus.value).toBe('disconnected')
  state.retry()
  expect(state.connectionStatus.value).toBe('connecting')
  expect(await openStream()).not.toBe(stream)
  expect(stream.close).toHaveBeenCalledOnce()
  expect(fetchSlots).toHaveBeenCalledOnce()
  expect(state.slots.value[0]).toMatchObject(update)
})

it('closes the active stream and clears the highlight timer on disposal', async () => {
  mount()
  const stream = await openStream()
  stream.send(JSON.stringify(update))
  unmount()
  expect(stream.close).toHaveBeenCalledOnce()
  expect(vi.getTimerCount()).toBe(0)
})

it('aborts an unfinished request and never opens a stream after disposal', async () => {
  mount()
  const signal = fetchSlots.mock.calls[0]?.[1]?.signal
  unmount()
  expect(signal?.aborted).toBe(true)
  await vi.advanceTimersByTimeAsync(0)
  expect(FakeStream.current).toBeUndefined()
})
