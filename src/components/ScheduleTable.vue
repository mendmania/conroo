<script setup lang="ts">
import { TIME_ZONE, type Schedule } from '../domain/schedule'
import CapacityCell from './CapacityCell.vue'

defineProps<{ schedule: Schedule; highlightedSlotId: number | null }>()
</script>

<template>
  <v-table fixed-header class="schedule" :style="{ '--day-count': schedule.days.length }">
    <caption class="sr-only">
      {{
        schedule.range
      }}
      · Current / maximum
    </caption>
    <thead>
      <tr>
        <th scope="col">Time ({{ TIME_ZONE }})</th>
        <th v-for="day in schedule.days" :key="day.key" scope="col">
          <time :datetime="day.key">{{ day.label }}</time>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in schedule.rows" :key="row.interval">
        <th scope="row">{{ row.interval }}</th>
        <td v-for="day in schedule.days" :key="day.key">
          <span v-if="!row.byDay.has(day.key)" class="missing">
            <span aria-hidden="true">—</span><span class="sr-only">No slot</span>
          </span>
          <CapacityCell
            v-for="slot in row.byDay.get(day.key)"
            :key="slot.id"
            :time-slot="slot"
            :data-slot-id="slot.id"
            class="slot"
            :class="{ changed: slot.id === highlightedSlotId }"
          />
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<style scoped>
.schedule.v-table {
  --v-table-row-height: var(--row-height);
  --v-table-header-height: var(--row-height);
  --v-border-color: var(--v-theme-divider);
  --v-border-opacity: 1;
  --cell-padding: clamp(12px, 1.35vw, 22px);
  color: inherit;
  font-size: var(--cell-font);
  border-radius: 12px 12px 0 0;
  border-bottom: 1px solid rgb(var(--v-theme-divider));
}
.schedule :deep(.v-table__wrapper) {
  max-height: max(
    55vh,
    calc(100dvh - var(--header-height) - var(--overview-height) - var(--legend-height))
  );
}
.schedule :deep(table) {
  table-layout: fixed;
  min-width: calc(8.9em + 150px * var(--day-count));
}
.schedule.v-table :deep(.v-table__wrapper > table > thead > tr > th) {
  background: rgb(var(--v-theme-table-header));
  font-weight: 800;
  font-size: 1.04em;
  height: calc(var(--row-height) + 4px);
}
.schedule.v-table :deep(table > thead > tr > th),
.schedule.v-table :deep(table > tbody > tr > th) {
  transition: none;
  white-space: nowrap;
  padding-inline: var(--cell-padding);
}
.schedule.v-table :deep(table > tbody > tr > td) {
  padding: 0;
}
.schedule th:first-child {
  width: 8.9em;
  position: sticky;
  left: 0;
  z-index: 1;
  background: white;
}
.schedule.v-table :deep(table > thead > tr > th:first-child) {
  z-index: 2;
}
.schedule :deep(table > tbody > tr > td) {
  transition: none;
}
.schedule th + th,
.schedule td {
  border-left: 1px solid rgb(var(--v-theme-divider));
}
.slot,
.missing {
  min-height: var(--row-height);
  padding-inline: var(--cell-padding);
}
.slot + .slot {
  border-top: 1px dashed rgb(var(--v-theme-divider));
}
.missing {
  display: flex;
  align-items: center;
  color: rgb(var(--v-theme-muted));
}
</style>
