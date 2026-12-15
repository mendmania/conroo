<script setup lang="ts">
import { computed } from 'vue'
import TimeButton from './TimeButton.vue'
import { mdiClockOutline } from '@mdi/js'
import { TIME_ZONE, type Schedule } from '../domain/schedule'
import type { Category } from '../domain/timeSlots'
import CapacityCell from './CapacityCell.vue'

const props = defineProps<{
  schedule: Schedule
  guideId: number | null
  highlightedSlotId: number | null
  category: Category | null
}>()
defineEmits<{ compare: [interval: string]; focusSlot: [id: number | null] }>()

const guideDay = computed(() =>
  props.guideId === null ? undefined : props.schedule.dayKeyBySlotId.get(props.guideId),
)
</script>

<template>
  <v-table fixed-header class="schedule">
    <caption class="d-sr-only">
      {{
        schedule.range
      }}
      · Current / maximum
    </caption>
    <thead>
      <tr>
        <th scope="col">
          <v-icon :icon="mdiClockOutline" size="17" />
          Time ({{ TIME_ZONE }})
          <span class="capacity-key" aria-hidden="true">Current / maximum</span>
        </th>
        <th
          v-for="day in schedule.days"
          :key="day.key"
          scope="col"
          :class="{ guide: day.key === guideDay }"
        >
          <time :datetime="day.key">
            <span class="weekday">{{ day.weekday }}</span>
            <span class="short-weekday">{{ day.shortWeekday }}</span>
            <span class="date">{{ day.shortDate }}</span>
          </time>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in schedule.rows" :key="row.interval">
        <th scope="row">
          <TimeButton :interval="row.interval" @compare="$emit('compare', $event)" />
        </th>
        <td v-for="day in schedule.days" :key="day.key" :class="{ guide: day.key === guideDay }">
          <span v-if="!row.byDay.has(day.key)" class="missing">
            <span aria-hidden="true">—</span><span class="d-sr-only">No slot</span>
          </span>
          <CapacityCell
            v-for="slot in row.byDay.get(day.key)"
            :key="slot.id"
            :time-slot="slot"
            :category="category"
            class="slot"
            :changed="slot.id === highlightedSlotId"
            :located="slot.id === guideId"
            @focus-slot="$emit('focusSlot', $event)"
          />
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<style scoped>
.schedule.v-table {
  --v-table-header-height: var(--column-height);
  --grid-height: calc(
    100dvh - var(--masthead-height) - var(--toolbar-height) - var(--panel-padding) -
      var(--bottom-gap)
  );
  /* Leave room for all ten intervals in the regular week. Longer days scroll within the grid. */
  --v-table-row-height: clamp(42px, (var(--grid-height) - var(--column-height)) / 10, 68px);
  --time-width: clamp(126px, 11cqi, 158px);
  --v-border-color: var(--v-theme-divider);
  --v-border-opacity: 0.72;
  color: inherit;
  font-size: 15px;
  line-height: 20px;
  border-radius: 0;
}

.schedule :deep(.v-table__wrapper) {
  position: relative;
  max-height: max(55dvh, var(--grid-height));
  scroll-padding: var(--column-height) 0 0 var(--time-width);
}

.schedule.v-table th[scope='col'] {
  box-shadow: none;
  font-size: 16px;
  color: rgb(var(--v-theme-on-surface));
  text-align: center;
  font-weight: 800;
}

.schedule.v-table thead th:first-child {
  z-index: 2;
  color: rgb(var(--v-theme-muted));
  font-size: 14px;
  text-align: left;
}

.capacity-key {
  display: block;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}

.schedule.v-table :is(th, td) {
  transition: background-color 210ms;
  white-space: nowrap;
  padding: 0 calc(var(--cell-gap) / 2);
}

.schedule th:first-child {
  width: var(--time-width);
  min-width: var(--time-width);
  position: sticky;
  left: 0;
  z-index: 1;
  background: rgb(var(--v-theme-surface));
}

.schedule.v-table tbody th {
  height: var(--v-table-row-height);
  font-weight: 650;
}

.schedule tbody tr:hover > th {
  color: rgb(var(--v-theme-primary));
}

.date {
  color: rgb(var(--v-theme-muted));
  font-size: 14px;
  font-weight: 600;
  margin-left: 7px;
}

.short-weekday {
  display: none;
}

.slot,
.missing {
  min-height: calc(var(--v-table-row-height) - var(--cell-gap));
}

.slot + .slot {
  margin-top: var(--cell-gap);
}

.missing {
  display: grid;
  place-items: center;
  border-radius: var(--cell-radius);
  background: rgb(var(--v-theme-background));
  color: rgb(var(--v-theme-muted));
}

.schedule.v-table thead th.guide,
.schedule.v-table tbody tr:has(.located) > th {
  color: rgb(var(--v-theme-primary));
  font-weight: 800;
}
.guide .date {
  color: inherit;
}
.schedule.v-table thead th.guide,
.schedule td.guide,
.schedule tbody tr:has(.located) > * {
  background: rgb(var(--v-theme-guide));
}
.schedule td {
  border-left: 1px solid rgba(var(--v-theme-divider), 0.65);
}

.schedule tbody tr:hover td:not(.guide) {
  background: rgba(var(--v-theme-primary), 0.035);
}

@container board (max-width: 1120px) {
  .schedule.v-table {
    font-size: 14px;
  }
  .weekday {
    display: none;
  }
  .short-weekday {
    display: inline;
  }
}
</style>
