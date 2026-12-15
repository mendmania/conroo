<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { useScheduleTarget } from '../composables/useScheduleFocus'
import type { Category, TimeSlot } from '../domain/timeSlots'
import { categories } from './categories'

const props = defineProps<{
  timeSlot: TimeSlot
  compact?: boolean
  category?: Category | null
  changed?: boolean
  located?: boolean
}>()
defineEmits<{ focusSlot: [id: number | null] }>()
useScheduleTarget(useTemplateRef('cell'), () => (props.compact ? undefined : props.timeSlot.id))
const description = computed(() => {
  if (props.compact) return
  const { currentCapacity, maxCapacity } = props.timeSlot
  const percent = Math.round((100 * currentCapacity) / maxCapacity)
  return `Current / maximum · ${currentCapacity} / ${maxCapacity} (${percent}%)`
})
</script>

<template>
  <span
    ref="cell"
    class="capacity align-center"
    :class="{
      compact,
      changed,
      located,
      subdued: category && category !== timeSlot.category,
      matched: category === timeSlot.category,
    }"
    :data-slot-id="compact ? undefined : timeSlot.id"
    :data-category="timeSlot.category"
    :style="{ '--tile-color': `rgb(var(--v-theme-tile-${timeSlot.category}))` }"
    :tabindex="compact ? undefined : -1"
    :title="description"
    @focus="$emit('focusSlot', timeSlot.id)"
    @blur="$emit('focusSlot', null)"
  >
    <v-icon :icon="categories[timeSlot.category].icon" :color="'category-' + timeSlot.category" />
    <span class="d-sr-only">{{ categories[timeSlot.category].label }} category, </span>
    <span class="amount text-no-wrap">
      <strong>{{ timeSlot.currentCapacity }}</strong> / {{ timeSlot.maxCapacity }}
    </span>
    <v-progress-linear
      v-if="!compact"
      :model-value="timeSlot.currentCapacity"
      :max="timeSlot.maxCapacity"
      :color="'category-' + timeSlot.category"
      bg-color="track"
      :bg-opacity="1"
      :height="7"
      rounded
      rounded-bar
      aria-hidden="true"
    />
  </span>
</template>

<style scoped>
.capacity {
  display: grid;
  grid-template-columns: 13px 58px minmax(36px, 1fr);
  gap: 9px;
  padding-inline: clamp(11px, 1vw, 18px);
  scroll-margin: 3px;
  border-radius: var(--cell-radius);
  font-size: 14px;
  line-height: 20px;
  transition:
    background 160ms,
    box-shadow 160ms;
}

.capacity .v-icon {
  font-size: 13px;
}

.amount {
  color: rgb(var(--v-theme-muted));
  font-weight: 550;
}

strong {
  font-size: 18px;
  font-weight: 800;
  color: rgb(var(--v-theme-on-surface));
}

.subdued strong {
  color: inherit;
}

.subdued .v-progress-linear,
.subdued .v-icon {
  filter: grayscale(1);
  opacity: 0.6;
}

.capacity.matched,
.capacity.compact {
  background: var(--tile-color);
}
.capacity :deep(.v-progress-linear__determinate) {
  transition:
    width 320ms cubic-bezier(0.2, 0.8, 0.2, 1),
    background-color 240ms;
}
.capacity.located,
.capacity.changed {
  background: rgb(var(--v-theme-accent-soft));
  box-shadow: inset 0 0 0 2px rgba(var(--v-theme-primary), 0.7);
}
.capacity.changed {
  animation: lightUp 0.9s ease-out;
  box-shadow:
    inset 0 0 0 2px rgb(var(--v-theme-primary)),
    0 0 0 3px #3b39ef20;
  outline: none;
}

@keyframes lightUp {
  0% {
    background: rgba(var(--v-theme-primary), 0.22);
  }
}
.capacity:focus:not(.changed) {
  outline: 2px dashed rgb(var(--v-theme-primary));
  outline-offset: -2px;
}

@media (min-width: 960px) and (max-width: 1199px), (max-width: 374.98px) {
  .capacity {
    grid-template-columns: 12px 51px minmax(32px, 1fr);
    padding-inline: 9px;
    gap: 6px;
    font-size: 13px;
  }

  .capacity .v-icon {
    font-size: 12px;
  }

  strong {
    font-size: 16px;
  }
}

@container board (min-width: 760px) and (max-width: 1090px) {
  .capacity {
    grid-template-columns: 12px 51px minmax(31px, 1fr);
    padding-inline: 9px;
    gap: 6px;
    font-size: 13px;
  }
  .capacity strong {
    font-size: 17px;
  }
}
.capacity.compact {
  grid-template-columns: auto auto;
  font-size: inherit;
  gap: 6px;
  padding: 3px 8px;
  border-radius: 6px;
}

.compact .amount,
.compact strong {
  font-size: inherit;
  color: rgb(var(--v-theme-on-surface));
  font-weight: 800;
}
</style>
