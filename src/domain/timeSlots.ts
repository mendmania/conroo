export type Category = 'green' | 'yellow' | 'red'

export interface SlotUpdate {
  id: number
  currentCapacity: number
  category: Category
}

export interface TimeSlot extends SlotUpdate {
  startTime: number
  endTime: number
  maxCapacity: number
}

const MAX_CAPACITY = 50
const isoTimestamp =
  /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):\d{2}(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input)
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function parseTimestamp(value: unknown): number {
  const match = typeof value === 'string' && isoTimestamp.exec(value)
  if (!match) throw new Error('Expected an ISO timestamp')

  const [timestamp, zone] = match
  const time = Date.parse(zone ? timestamp : timestamp + 'Z')
  const date = timestamp.slice(0, 10)
  if (!Number.isFinite(time) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw new Error('Invalid date or time')
  }
  return time
}

export function parseSlotUpdate(input: unknown): SlotUpdate | null {
  if (!isRecord(input)) return null
  const { id, currentCapacity, category } = input
  if (!isNonNegativeInteger(id)) return null
  if (!isNonNegativeInteger(currentCapacity) || currentCapacity > MAX_CAPACITY) return null
  if (category !== 'green' && category !== 'yellow' && category !== 'red') return null
  return { id, currentCapacity, category }
}

function parseTimeSlot(value: unknown): TimeSlot {
  if (!isRecord(value) || !isRecord(value.capacity)) throw new Error('Missing slot or capacity')
  const { id, category, capacity } = value
  const currentCapacity = capacity.current_capacity ?? capacity.current
  const maxCapacity = capacity.max_capacity ?? capacity.maximum
  const status = parseSlotUpdate({ id, category, currentCapacity })
  if (!status || maxCapacity !== MAX_CAPACITY) throw new Error('Invalid slot data')

  const startTime = parseTimestamp(value.start_time ?? value.startTime)
  const endTime = parseTimestamp(value.end_time ?? value.endTime)
  if (startTime >= endTime) throw new Error('Slot must end after it starts')
  return { ...status, startTime, endTime, maxCapacity }
}

export function parseTimeSlots(input: unknown): TimeSlot[] {
  if (!Array.isArray(input)) throw new Error('Expected a list of time slots')
  const slots = input.map(parseTimeSlot)
  const ids = new Set(slots.map((slot) => slot.id))
  if (ids.size !== slots.length) throw new Error('Duplicate slot ID')
  return slots
}

export function applySlotUpdate(slots: TimeSlot[], update: SlotUpdate): TimeSlot[] | null {
  const index = slots.findIndex((slot) => slot.id === update.id)
  const slot = slots[index]
  if (!slot) return null
  const { currentCapacity, category } = update
  if (slot.currentCapacity === currentCapacity && slot.category === category) return slots

  const next = slots.slice()
  next[index] = { ...slot, currentCapacity, category }
  return next
}
