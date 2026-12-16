<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { TIME_ZONE, type Schedule } from '../domain/schedule'
import { categories } from './categories'

const props = defineProps<{
  schedule: Schedule
  highlightedSlotId: number | null
  latestSlotId: number | null
}>()
const interval = defineModel<string>({ required: true })
const radios = useTemplateRef('radios')
const selected = computed(() =>
  Math.max(
    0,
    props.schedule.rows.findIndex((row) => row.interval === interval.value),
  ),
)
const row = computed(() => props.schedule.rows[selected.value])

// Adjacent intervals can start at the same time but have different end times.
const options = computed(() => {
  const starts = props.schedule.rows.map((item) => item.interval.slice(0, 5))
  return props.schedule.rows.map(({ interval }, index) => {
    const start = starts[index]
    const shared = start === starts[index - 1] || start === starts[index + 1]
    return { interval, start, end: shared ? interval.slice(6) : '' }
  })
})

function indicator(columns: number) {
  const x = selected.value % columns
  const y = Math.floor(selected.value / columns)
  return `translate(calc((100% + var(--gap)) * ${x}), calc((100% + var(--gap)) * ${y}))`
}

function navigate(event: KeyboardEvent) {
  const group = event.currentTarget as HTMLElement
  const count = options.value.length
  const columns = getComputedStyle(group).gridTemplateColumns.split(' ').length
  const step = count > columns ? columns : 1
  const index = selected.value
  // Wrap within the current column, including a partially filled last row.
  const first = index % step
  const last = first + Math.floor((count - 1 - first) / step) * step
  const targets: Record<string, number> = {
    ArrowLeft: (index + count - 1) % count,
    ArrowRight: (index + 1) % count,
    ArrowUp: index === first ? last : index - step,
    ArrowDown: index === last ? first : index + step,
    Home: 0,
    End: count - 1,
  }
  const next = targets[event.key]
  if (next === undefined) return
  const option = options.value[next]
  if (!option) return
  event.preventDefault()
  interval.value = option.interval
  radios.value?.find((button) => button.value === option.interval)?.focus()
}
</script>

<template>
  <div v-if="row" class="comparison">
    <div
      class="intervals"
      role="radiogroup"
      :aria-label="`Time interval (${TIME_ZONE})`"
      :style="{ '--count': options.length, '--compact': indicator(5), '--wide': indicator(10) }"
      @keydown="navigate"
    >
      <button
        v-for="(option, index) in options"
        :key="option.interval"
        ref="radios"
        :value="option.interval"
        type="button"
        role="radio"
        :aria-label="option.interval"
        :title="option.interval"
        :aria-checked="selected === index"
        :tabindex="selected === index ? 0 : -1"
        @click="interval = option.interval"
      >
        {{ option.start }}
        <small v-if="option.end">–{{ option.end }}</small>
      </button>
    </div>
    <div class="summary d-flex flex-wrap align-baseline justify-space-between ga-1">
      <strong>{{ row.interval }} {{ TIME_ZONE }}</strong>
      <span>Current / maximum</span>
    </div>
    <ul class="days" :aria-label="row.interval + ' ' + TIME_ZONE">
      <li v-for="day in schedule.days" :key="day.key">
        <div v-if="!row.byDay.has(day.key)" class="reading missing">
          <time :datetime="day.key">{{ day.label }}</time>
          <span>No slot</span>
        </div>
        <div
          v-for="slot in row.byDay.get(day.key)"
          :key="slot.id"
          class="reading"
          :class="{ latest: slot.id === latestSlotId, changed: slot.id === highlightedSlotId }"
          :style="{ '--tone': 'rgb(var(--v-theme-category-' + slot.category + '))' }"
        >
          <time :datetime="day.key">
            {{ day.label }}
            <span v-if="slot.id === latestSlotId" class="badge">Latest</span>
          </time>
          <span class="value">
            <v-icon :icon="categories[slot.category].icon" size="14" />
            <span class="d-sr-only">{{ categories[slot.category].label }} category, </span>
            <strong>{{ slot.currentCapacity }}</strong> / {{ slot.maxCapacity }}
          </span>
          <span class="meter d-flex" aria-hidden="true">
            <span :style="{ width: (slot.currentCapacity / slot.maxCapacity) * 100 + '%' }" />
          </span>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.comparison {
  container-type: inline-size;
}

.intervals {
  --gap: 4px;
  display: grid;
  grid-template-columns: repeat(min(5, var(--count)), minmax(0, 1fr));
  grid-auto-rows: minmax(44px, 1fr);
  gap: var(--gap);
  background: rgb(var(--v-theme-background));
  padding: 6px;
  border-radius: 14px;
}

.intervals::before,
button:first-child {
  grid-area: 1 / 1;
}

.intervals::before {
  content: '';
  background: rgb(var(--v-theme-primary));
  border-radius: 9px;
  transform: var(--compact);
  transition: transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

button {
  position: relative;
  color: rgb(var(--v-theme-muted));
  font-size: clamp(13px, 4cqi, 15px);
  font-weight: 750;
  line-height: 1.25;
  border-radius: 9px;
  transition: color 140ms;
}

button[aria-checked='true'] {
  color: rgb(var(--v-theme-on-primary));
}

button[aria-checked='false']:hover {
  background: rgba(var(--v-theme-on-surface), 0.06);
}

small {
  display: block;
  font-size: 11px;
}

.summary {
  margin: 18px 0 12px;
  font-size: clamp(12px, 3.6cqi, 14px);
  color: rgb(var(--v-theme-muted));
  font-weight: 650;
}

strong {
  color: rgb(var(--v-theme-on-surface));
  font-size: clamp(17px, 5.5cqi, 26px);
  font-weight: 800;
  letter-spacing: -0.025em;
}

.days {
  display: grid;
  gap: 10px;
  list-style: none;
}

.reading {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 10px 4px;
  border-radius: 14px;
  border: 1px solid rgb(var(--v-theme-divider));
  padding: 13px clamp(10px, 3.6cqi, 16px);
  transition:
    border-color 200ms,
    box-shadow 200ms;
}

.reading + .reading {
  margin-top: 6px;
}

.latest {
  border-color: rgb(var(--v-theme-primary));
  background: rgb(var(--v-theme-accent-soft));
}

.changed {
  box-shadow: inset 0 0 0 1px rgb(var(--v-theme-primary));
}

time,
.value {
  display: flex;
  align-items: center;
  gap: 6px;
}

time {
  flex-wrap: wrap;
  font-size: clamp(14px, 4.2cqi, 16px);
  font-weight: 800;
}

.badge {
  padding: 2px 7px;
  border-radius: 20px;
  font-size: 11px;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.1);
}

.value,
.missing span {
  color: rgb(var(--v-theme-muted));
  font-size: 14px;
  font-weight: 650;
  white-space: nowrap;
}

.value strong {
  font-size: clamp(22px, 6.5cqi, 34px);
  line-height: 1.1;
}

.value .v-icon {
  color: var(--tone);
}

.meter {
  grid-column: 1 / -1;
  background: rgb(var(--v-theme-track));
  height: 9px;
  border-radius: 10px;
}

.meter span {
  background: var(--tone);
  border-radius: inherit;
  transition:
    width 320ms cubic-bezier(0.2, 0.8, 0.2, 1),
    background 180ms;
}

@container (min-width: 640px) {
  .intervals {
    grid-template-columns: repeat(min(10, var(--count)), minmax(0, 1fr));
  }
  .intervals::before {
    transform: var(--wide);
  }
}

@container (min-width: 810px) {
  .days {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 12px;
  }
  .reading {
    grid-template-columns: 1fr;
    gap: 18px;
    padding: 18px clamp(8px, 5cqi - 32px, 16px);
  }
  time {
    justify-content: space-between;
    gap: 4px;
    font-size: 14px;
  }
  .badge {
    padding-inline: 5px;
    font-size: 10px;
  }
  .missing {
    min-height: 100%;
    align-content: start;
  }
  .meter {
    height: 11px;
  }
}
</style>
