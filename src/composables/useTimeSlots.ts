import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import type { SlotUpdate, TimeSlot } from '../domain/timeSlots'
import { fetchTimeSlots, subscribeToSlots, type ConnectionStatus } from '../services/timeSlotsApi'

export type LoadState = 'loading' | 'ready' | 'error'

export interface LatestChange {
  sequence: number
  previous: TimeSlot
  slot: TimeSlot
  receivedAt: number
}

export const HISTORY_LIMIT = 20

export function useTimeSlots() {
  const slots = ref<TimeSlot[]>([])
  const slotsById = computed(() => new Map(slots.value.map((slot) => [slot.id, slot])))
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

  function receiveUpdate({ id, currentCapacity, category }: SlotUpdate) {
    const slot = slotsById.value.get(id)
    if (!slot) return

    const receivedAt = Date.now()
    lastEventReceivedAt.value = receivedAt
    if (slot.currentCapacity === currentCapacity && slot.category === category) return

    // Days and rows share this reactive slot. Only history needs snapshots.
    const previous = Object.freeze({ ...slot })
    slot.currentCapacity = currentCapacity
    slot.category = category

    const change = Object.freeze({
      sequence: ++sequence,
      previous,
      slot: Object.freeze({ ...slot }),
      receivedAt,
    })
    changes.value = [change, ...changes.value].slice(0, HISTORY_LIMIT)
    highlightedSlotId.value = id
    window.clearTimeout(highlightTimer)
    highlightTimer = window.setTimeout(() => {
      highlightedSlotId.value = null
    }, 1500)
  }

  function connect() {
    unsubscribe?.()
    connectionStatus.value = 'connecting'
    try {
      unsubscribe = subscribeToSlots(receiveUpdate, (status) => {
        connectionStatus.value = status
      })
    } catch {
      unsubscribe = undefined
      connectionStatus.value = 'disconnected'
    }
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
