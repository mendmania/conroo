import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { applySlotUpdate, type SlotUpdate, type TimeSlot } from '../domain/timeSlots'
import { fetchTimeSlots, subscribeToSlots, type ConnectionStatus } from '../services/timeSlotsApi'

export type LoadState = 'loading' | 'ready' | 'error'

export interface LatestChange {
  sequence: number
  previous: TimeSlot
  slot: TimeSlot
  receivedAt: number
}

const HISTORY_LIMIT = 20

export function useTimeSlots() {
  const slots = shallowRef<TimeSlot[]>([])
  const loadState = ref<LoadState>('loading')
  const connectionStatus = ref<ConnectionStatus>('connecting')
  const lastEventReceivedAt = ref<number | null>(null)
  const changes = shallowRef<LatestChange[]>([])
  const latestChange = computed(() => changes.value[0] ?? null)
  const highlightedSlotId = ref<number | null>(null)

  let sequence = 0
  let request: AbortController | undefined
  let unsubscribe: (() => void) | undefined
  let highlightTimer: number | undefined

  function receiveUpdate(update: SlotUpdate) {
    const next = applySlotUpdate(slots.value, update)
    if (!next) return

    const receivedAt = Date.now()
    lastEventReceivedAt.value = receivedAt
    if (next === slots.value) return

    const index = next.findIndex((slot) => slot.id === update.id)
    const previous = slots.value[index]
    const slot = next[index]
    if (!previous || !slot) return

    const change = Object.freeze({
      sequence: ++sequence,
      previous: Object.freeze({ ...previous }),
      slot: Object.freeze({ ...slot }),
      receivedAt,
    })
    slots.value = next
    changes.value = [change, ...changes.value].slice(0, HISTORY_LIMIT)
    highlightedSlotId.value = update.id
    window.clearTimeout(highlightTimer)
    highlightTimer = window.setTimeout(() => {
      highlightedSlotId.value = null
    }, 1500)
  }

  function connect() {
    unsubscribe?.()
    connectionStatus.value = 'connecting'
    unsubscribe = subscribeToSlots(receiveUpdate, (status) => {
      connectionStatus.value = status
    })
  }

  async function load() {
    request?.abort()
    const controller = new AbortController()
    request = controller
    loadState.value = 'loading'
    try {
      const snapshot = await fetchTimeSlots(controller.signal)
      if (controller.signal.aborted) return
      slots.value = snapshot
    } catch {
      if (!controller.signal.aborted) loadState.value = 'error'
      return
    }
    loadState.value = 'ready'
    if (slots.value.length) connect()
  }

  function retry() {
    if (slots.value.length) connect()
    else void load()
  }

  onMounted(load)
  onUnmounted(() => {
    request?.abort()
    unsubscribe?.()
    window.clearTimeout(highlightTimer)
  })

  return {
    slots,
    loadState,
    connectionStatus,
    lastEventReceivedAt,
    changes,
    latestChange,
    highlightedSlotId,
    retry,
  }
}
