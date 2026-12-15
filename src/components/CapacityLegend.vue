<script setup lang="ts">
import { computed } from 'vue'
import type { Category, TimeSlot } from '../domain/timeSlots'
import { categories } from './categories'

const props = defineProps<{ slots: TimeSlot[] }>()
const selected = defineModel<Category | null>({ required: true })
const totals = computed(() => {
  const counts: Record<Category, number> = { green: 0, yellow: 0, red: 0 }
  for (const slot of props.slots) counts[slot.category]++
  return counts
})
</script>

<template>
  <div class="legend d-flex align-center" role="group" aria-label="Capacity legend">
    <button
      class="schedule-button"
      type="button"
      :aria-pressed="!selected"
      :aria-label="'All slots ' + slots.length"
      @click="selected = null"
    >
      <span>All<span class="all-label"> slots</span></span>
      <strong>{{ slots.length }}</strong>
    </button>
    <button
      v-for="(category, color) in categories"
      :key="color"
      class="schedule-button"
      type="button"
      :title="'Highlight ' + category.label.toLowerCase() + ' slots'"
      :aria-label="category.label + ' ' + totals[color]"
      :aria-pressed="selected === color"
      @click="selected = selected === color ? null : color"
    >
      <v-icon :icon="category.icon" :color="'category-' + color" />
      <span class="long-label">{{ category.label }}</span>
      <strong>{{ totals[color] }}</strong>
    </button>
  </div>
</template>

<style scoped>
.legend {
  gap: 6px;
}

button {
  height: 40px;
  gap: 7px;
  white-space: nowrap;
  font-weight: 650;
  color: rgb(var(--v-theme-muted));
  transition:
    background 120ms,
    border-color 120ms;
}

button .v-icon {
  font-size: 13px;
}

button strong {
  min-width: 2ch;
  color: rgb(var(--v-theme-on-surface));
  font-weight: 800;
}

button:hover {
  border-color: #a8adcb;
}

button[aria-pressed='true'] {
  border-color: rgba(var(--v-theme-primary), 0.5);
}

button[aria-pressed='true'] strong {
  color: inherit;
}

@container board (min-width: 760px) and (max-width: 1130px) {
  button {
    font-size: 13px;
    padding-inline: 8px;
    gap: 5px;
  }
}

@media (max-width: 959.98px) {
  button {
    height: var(--control-size);
    flex: 1;
    padding-inline: 3px;
    gap: 6px;
  }
}

@media (max-width: 479.98px) {
  .all-label {
    display: none;
  }
}

@media (min-width: 375px) and (max-width: 479.98px) {
  button {
    gap: 4px;
    font-size: 12px;
    flex: 1 0 auto;
    padding-inline: 2px;
  }

  button .v-icon {
    font-size: 11px;
  }

  button strong {
    font-size: 14px;
  }
}

@media (max-width: 374.98px) {
  .long-label {
    display: none;
  }
}
</style>
