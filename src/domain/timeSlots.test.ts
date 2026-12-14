import { assert, describe, expect, it } from 'vitest'
import { applySlotUpdate, parseSlotUpdate, parseTimeSlots } from './timeSlots'

const morning = {
  id: 0,
  start_time: '2024-12-02T08:00:00Z',
  end_time: '2024-12-02T09:00:00Z',
  category: 'green',
  capacity: { current_capacity: 0, max_capacity: 50 },
}

const later = {
  id: 1,
  startTime: '2024-12-02T09:00:00',
  endTime: '2024-12-02T11:00:00+01:00',
  category: 'yellow',
  capacity: { current: 20, maximum: 50 },
}

describe('parseTimeSlots', () => {
  it('normalizes both REST formats in input order and reads unzoned times as UTC', () => {
    expect(parseTimeSlots([later, morning])).toEqual([
      {
        id: 1,
        startTime: Date.UTC(2024, 11, 2, 9),
        endTime: Date.UTC(2024, 11, 2, 10),
        category: 'yellow',
        currentCapacity: 20,
        maxCapacity: 50,
      },
      {
        id: 0,
        startTime: Date.UTC(2024, 11, 2, 8),
        endTime: Date.UTC(2024, 11, 2, 9),
        category: 'green',
        currentCapacity: 0,
        maxCapacity: 50,
      },
    ])
  })

  it('accepts an empty schedule but rejects invalid snapshots and duplicate IDs', () => {
    expect(parseTimeSlots([])).toEqual([])
    expect(() => parseTimeSlots(null)).toThrow()
    expect(() => parseTimeSlots([morning, { ...later, id: 0 }])).toThrow()
    expect(() => parseTimeSlots([morning, { ...later, capacity: null }])).toThrow()
    expect(() => parseTimeSlots([{ ...later, capacity: { current: 10, maximum: 20 } }])).toThrow()
  })

  it.each(['invalid', '2024-02-30T09:00:00Z', morning.end_time, '2024-12-02T10:00:00Z'])(
    'rejects an impossible or out-of-order start time of %s',
    (start_time) => {
      expect(() => parseTimeSlots([{ ...morning, start_time }])).toThrow()
    },
  )
})

describe('parseSlotUpdate', () => {
  it.each([0, 28, 50])('preserves the server category at %i of 50', (currentCapacity) => {
    const event = { id: 0, currentCapacity, category: 'red' }
    expect(parseSlotUpdate(event)).toEqual(event)
  })

  it('ignores malformed updates without coercing values', () => {
    const event = { id: 1, currentCapacity: 2, category: 'green' }
    expect(parseSlotUpdate(null)).toBeNull()
    expect(parseSlotUpdate({ ...event, id: '1' })).toBeNull()
    expect(parseSlotUpdate({ ...event, category: 'blue' })).toBeNull()
    for (const currentCapacity of [-1, 0.5, 51, '5', null]) {
      expect(parseSlotUpdate({ ...event, currentCapacity })).toBeNull()
    }
  })
})

describe('applySlotUpdate', () => {
  it('applies a change to the category even when the count is unchanged', () => {
    const slots = parseTimeSlots([later])
    const update = { id: 1, currentCapacity: 20, category: 'red' } as const
    expect(applySlotUpdate(slots, update)?.[0]).toMatchObject(update)
  })

  it('applies a change to the count even when the category is unchanged', () => {
    const slots = parseTimeSlots([later])
    const update = { id: 1, currentCapacity: 0, category: 'yellow' } as const
    expect(applySlotUpdate(slots, update)?.[0]).toMatchObject(update)
  })

  it('only replaces the matching slot and leaves the original untouched', () => {
    const slots = parseTimeSlots([morning, later])
    const next = applySlotUpdate(slots, { id: 1, currentCapacity: 28, category: 'red' })
    assert.isNotNull(next)
    expect(next[0]).toBe(slots[0])
    expect(next[1]).toEqual({ ...slots[1], currentCapacity: 28, category: 'red' })
    expect(slots[1]).toMatchObject({ currentCapacity: 20, category: 'yellow' })
  })

  it('distinguishes unknown IDs from repeated events for a known slot', () => {
    const slots = parseTimeSlots([morning])
    expect(applySlotUpdate(slots, { id: 1, currentCapacity: 1, category: 'red' })).toBeNull()
    expect(applySlotUpdate(slots, { id: 0, currentCapacity: 0, category: 'green' })).toBe(slots)
  })
})
