<script setup lang="ts">
import type { TimeSlot } from '../domain/timeSlots'
import { categories } from './categories'

defineProps<{ timeSlot: TimeSlot; compact?: boolean }>()
</script>

<template>
  <div class="capacity" :class="{ compact }" :data-category="timeSlot.category">
    <v-icon :icon="categories[timeSlot.category].icon" :color="'category-' + timeSlot.category" />
    <span class="sr-only">{{ categories[timeSlot.category].label }} category, </span>
    <span class="amount">
      <strong>{{ timeSlot.currentCapacity }}</strong> / {{ timeSlot.maxCapacity }}
    </span>
    <v-progress-linear
      v-if="!compact"
      :model-value="timeSlot.currentCapacity"
      :max="timeSlot.maxCapacity"
      :color="'category-' + timeSlot.category"
      bg-color="track"
      :bg-opacity="1"
      :height="6"
      rounded
      rounded-bar
      aria-hidden="true"
    />
  </div>
</template>

<style scoped>
.capacity {
  display: grid;
  grid-template-columns: 1.1em 3.55em minmax(2.25rem, 1fr);
  gap: clamp(8px, 0.8vw, 14px);
  align-items: center;
  font-size: var(--cell-font);
  line-height: 1.3;
}
.capacity .v-icon {
  font-size: 1.15em;
}
@media (max-width: 959.98px) {
  .capacity {
    gap: 0.75em;
  }
}
.amount {
  color: rgb(var(--v-theme-muted));
  font-weight: 600;
  white-space: nowrap;
}
strong {
  font-size: 1.18em;
  font-weight: 800;
  color: rgb(var(--v-theme-on-surface));
}
.compact {
  grid-template-columns: 1.1em auto;
  gap: 0.5em;
}
.compact .amount {
  color: inherit;
  font-weight: 700;
}
</style>
