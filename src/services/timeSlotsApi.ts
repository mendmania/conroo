import { parseSlotUpdate, parseTimeSlots, type SlotUpdate } from '../domain/timeSlots'

const baseUrl = (
  import.meta.env.VITE_API_BASE_URL || 'https://timeslot-stream-ha2tva3niq-ey.a.run.app'
).replace(/\/+$/, '')

export type ConnectionStatus = 'connecting' | 'live' | 'reconnecting' | 'disconnected'

export async function fetchTimeSlots(signal: AbortSignal) {
  const response = await fetch(`${baseUrl}/timeSlots`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
  })
  if (!response.ok) throw new Error(`Time slot request failed (HTTP ${response.status})`)
  const data: unknown = await response.json()
  return parseTimeSlots(data)
}

export function subscribeToSlots(
  onUpdate: (update: SlotUpdate) => void,
  onStatus: (status: ConnectionStatus) => void,
) {
  const source = new EventSource(`${baseUrl}/sse`)
  source.onopen = () => onStatus('live')
  source.onerror = () => {
    onStatus(source.readyState === EventSource.CLOSED ? 'disconnected' : 'reconnecting')
  }
  source.onmessage = (event: MessageEvent<string>) => {
    let payload: unknown
    try {
      payload = JSON.parse(event.data)
    } catch {
      return
    }
    const update = parseSlotUpdate(payload)
    if (update) onUpdate(update)
  }

  return () => {
    source.onopen = source.onerror = source.onmessage = null
    source.close()
  }
}
