<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatInterval, TIME_ZONE, type Schedule } from '../domain/schedule'
import CapacityCell from './CapacityCell.vue'

const props = defineProps<{ days: Schedule['days']; highlightedSlotId: number | null }>()
const selectedKey = ref(props.days[0]?.key)
const selectedDay = computed(
  () => props.days.find((day) => day.key === selectedKey.value) ?? props.days[0],
)
</script>

<template>
  <div class="days" role="group" aria-label="Schedule day">
    <v-btn
      v-for="day in days"
      :key="day.key"
      :aria-label="day.label"
      :aria-pressed="selectedDay?.key === day.key"
      :color="selectedDay?.key === day.key ? 'primary' : 'table-header'"
      @click="selectedKey = day.key"
    >
      {{ day.tab }}
    </v-btn>
  </div>

  <table v-if="selectedDay" class="day-list" :aria-label="'Time slots for ' + selectedDay.label">
    <thead>
      <tr>
        <th scope="col">Time ({{ TIME_ZONE }})</th>
        <th scope="col">Current / maximum</th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="slot in selectedDay.slots"
        :key="slot.id"
        :class="{ changed: slot.id === highlightedSlotId }"
      >
        <th scope="row">{{ formatInterval(slot) }}</th>
        <td><CapacityCell :time-slot="slot" :data-slot-id="slot.id" /></td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.days {
  display: flex;
  gap: 7px;
  padding: 6px;
  margin: -6px -6px 4px;
  overflow-x: auto;
}
.days .v-btn {
  flex: 1 0 54px;
  padding-inline: 3px;
  height: 44px;
  min-width: max-content;
  font-size: var(--cell-font);
}
.days .v-btn[aria-pressed='false'] {
  color: rgb(var(--v-theme-primary));
}
.day-list {
  width: 100%;
  text-align: left;
  border-spacing: 0;
  font-size: var(--cell-font);
}
.day-list th,
.day-list td {
  height: clamp(44px, 5.1dvh, 54px);
  padding: 4px var(--inner-padding);
  border-bottom: 1px solid rgb(var(--v-theme-divider));
}
.day-list th:first-child {
  width: 39%;
}
.day-list thead th {
  font-weight: 800;
}
.day-list tbody th {
  font-weight: 600;
}
.day-list .changed th {
  font-weight: 800;
}
</style>
