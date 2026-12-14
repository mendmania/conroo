import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { applySlotUpdate, type SlotUpdate, type TimeSlot } from '../domain/timeSlots'
import { fetchTimeSlots, subscribeToSlots, type ConnectionStatus } from '../services/timeSlotsApi'

export interface LatestChange {
  slot: TimeSlot
  receivedAt: number
}

export function useTimeSlots() {
  const slots = shallowRef<TimeSlot[]>([])
  const loadState = ref<'loading' | 'ready' | 'error'>('loading')
  const connectionStatus = ref<ConnectionStatus>('connecting')
  const lastEventReceivedAt = ref<number | null>(null)
  const change = ref<{ id: number; receivedAt: number } | null>(null)
  const highlightedSlotId = ref<number | null>(null)

  const latestChange = computed<LatestChange | null>(() => {
    if (!change.value) return null
    const { id, receivedAt } = change.value
    const slot = slots.value.find((slot) => slot.id === id)
    return slot ? { slot, receivedAt } : null
  })

  let request: AbortController | undefined
  let unsubscribe: (() => void) | undefined
  let highlightTimer: number | undefined

  function receiveUpdate(update: SlotUpdate) {
    const next = applySlotUpdate(slots.value, update)
    if (next === slots.value && !slots.value.some((slot) => slot.id === update.id)) return

    const receivedAt = Date.now()
    lastEventReceivedAt.value = receivedAt
    if (next === slots.value) return

    slots.value = next
    change.value = { id: update.id, receivedAt }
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
    latestChange,
    highlightedSlotId,
    retry,
  }
}
