import type { TimeSlot } from './timeSlots'

export const TIME_ZONE = 'UTC'

function formatter(options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: TIME_ZONE })
}

const rangeFormat = formatter({ day: 'numeric', month: 'long', year: 'numeric' })
const dayFormat = formatter({ weekday: 'short', day: 'numeric', month: 'short' })
const weekdayFormat = formatter({ weekday: 'long' })
const shortWeekdayFormat = formatter({ weekday: 'short' })
const shortDateFormat = formatter({ day: 'numeric', month: 'short' })
const timeFormat = formatter({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const clockFormat = formatter({ timeStyle: 'medium' })

export const formatDay = dayFormat.format
export const formatClock = clockFormat.format

const UTC_DAY_MS = 86_400_000

function dateKey(instant: number) {
  return new Date(instant).toISOString().slice(0, 10)
}

export function formatInterval(slot: TimeSlot) {
  const start = timeFormat.format(slot.startTime)
  const end = timeFormat.format(slot.endTime)
  const dayOffset = Math.floor(slot.endTime / UTC_DAY_MS) - Math.floor(slot.startTime / UTC_DAY_MS)
  return dayOffset ? `${start}–${end} +${dayOffset}` : `${start}–${end}`
}

interface ScheduleDay {
  key: string
  label: string
  weekday: string
  shortWeekday: string
  shortDate: string
  dayNumber: number
  slots: TimeSlot[]
}

interface ScheduleRow {
  interval: string
  byDay: Map<string, TimeSlot[]>
}

export function buildSchedule(slots: TimeSlot[]) {
  const chronological = [...slots].sort(
    (a, b) => a.startTime - b.startTime || a.endTime - b.endTime || a.id - b.id,
  )
  const days = new Map<string, ScheduleDay>()
  const rows = new Map<string, ScheduleRow>()
  const dayKeyBySlotId = new Map<number, string>()

  for (const slot of chronological) {
    const key = dateKey(slot.startTime)
    let day = days.get(key)
    if (!day) {
      day = {
        key,
        label: formatDay(slot.startTime),
        weekday: weekdayFormat.format(slot.startTime),
        shortWeekday: shortWeekdayFormat.format(slot.startTime),
        shortDate: shortDateFormat.format(slot.startTime),
        dayNumber: new Date(slot.startTime).getUTCDate(),
        slots: [],
      }
      days.set(key, day)
    }
    day.slots.push(slot)
    dayKeyBySlotId.set(slot.id, key)

    const interval = formatInterval(slot)
    let row = rows.get(interval)
    if (!row) {
      row = { interval, byDay: new Map() }
      rows.set(interval, row)
    }
    const cell = row.byDay.get(key) ?? []
    cell.push(slot)
    row.byDay.set(key, cell)
  }

  const first = chronological.at(0)
  const last = chronological.at(-1)
  return {
    range:
      first && last
        ? rangeFormat.formatRange(first.startTime, last.startTime).replace(/^(\d+)\s*–\s*/, '$1–')
        : '',
    days: Array.from(days.values()),
    dayKeyBySlotId,
    rows: Array.from(rows.values()).sort((a, b) => a.interval.localeCompare(b.interval)),
  }
}

export type Schedule = ReturnType<typeof buildSchedule>
