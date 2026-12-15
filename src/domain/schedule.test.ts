import { describe, expect, it } from 'vitest'
import { buildSchedule, formatClock, formatInterval } from './schedule'
import type { TimeSlot } from './timeSlots'

function slot(id: number, start: string, minutes = 30): TimeSlot {
  const startTime = Date.parse(start)
  return {
    id,
    startTime,
    endTime: startTime + minutes * 60_000,
    category: 'green',
    currentCapacity: 0,
    maxCapacity: 50,
  }
}

describe('buildSchedule', () => {
  it('orders days and intervals, aligning matching times even when days have gaps', () => {
    const monday = slot(1, '2024-12-02T09:30Z')
    const tuesday = slot(2, '2024-12-03T08:15Z')
    const later = slot(3, '2024-12-03T09:30Z')
    const { days, rows, range } = buildSchedule([later, monday, tuesday])

    expect(range).toBe('2–3 December 2024')
    expect(days.map((day) => day.label)).toEqual(['Mon 2 Dec', 'Tue 3 Dec'])
    expect(days[1]?.slots).toEqual([tuesday, later])
    expect(rows.map((row) => row.interval)).toEqual(['08:15–08:45', '09:30–10:00'])
    expect(rows[0]?.byDay.has('2024-12-02')).toBe(false)
    expect(rows[0]?.byDay.get('2024-12-03')).toEqual([tuesday])
    expect(rows[1]?.byDay.size).toBe(2)
  })

  it('preserves slots sharing a start time, including identical intervals', () => {
    const { rows } = buildSchedule([
      slot(1, '2024-12-02T08:00Z', 60),
      slot(2, '2024-12-02T08:00Z'),
      slot(3, '2024-12-02T08:00Z'),
    ])
    expect(rows.map((row) => row.interval)).toEqual(['08:00–08:30', '08:00–09:00'])
    expect(rows[0]?.byDay.get('2024-12-02')).toHaveLength(2)
  })

  it('uses UTC for grouping and labels, including the year boundary', () => {
    const late = slot(0, '2025-01-01T00:45:00+01:00')
    const early = slot(2, '2025-01-01T00:15Z')
    const { range, days, dayKeyBySlotId } = buildSchedule([early, late])
    expect(days.map((day) => day.key)).toEqual(['2024-12-31', '2025-01-01'])
    expect(dayKeyBySlotId.get(late.id)).toBe('2024-12-31')
    expect(dayKeyBySlotId.get(early.id)).toBe('2025-01-01')
    expect(range).toMatch(/2024.*2025/)
    expect(formatInterval(late)).toBe('23:45–00:15 +1')
    expect(formatClock(early.startTime)).toBe('00:15:00')
  })

  it('leaves an empty schedule empty', () => {
    expect(buildSchedule([])).toEqual({ days: [], rows: [], dayKeyBySlotId: new Map(), range: '' })
  })
})
