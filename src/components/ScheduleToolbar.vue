<script setup lang="ts">
import { mdiChartBar, mdiHistory } from '@mdi/js'
import { useTemplateRef } from 'vue'
import { useDisplay } from 'vuetify'
import { useScheduleTarget } from '../composables/useScheduleFocus'
import type { LatestChange as Change } from '../composables/useTimeSlots'
import type { Category, TimeSlot } from '../domain/timeSlots'
import CapacityLegend from './CapacityLegend.vue'
import LatestChange from './LatestChange.vue'

defineProps<{
  slots: TimeSlot[]
  latestChange: Change | null
  historyOpen: boolean
}>()
defineEmits<{ show: [id: number]; compare: []; toggleHistory: [] }>()
const category = defineModel<Category | null>('category', { required: true })
const { mdAndUp } = useDisplay()
useScheduleTarget(useTemplateRef('compareButton'), 'compare')
useScheduleTarget(useTemplateRef('historyButton'), 'history')
</script>

<template>
  <div class="toolbar d-md-flex align-center justify-space-between">
    <CapacityLegend v-if="mdAndUp" v-model="category" :slots="slots" />
    <LatestChange class="ml-md-auto" :change="latestChange" @show="$emit('show', $event)" />
    <button
      v-if="mdAndUp"
      ref="compareButton"
      type="button"
      class="schedule-button"
      aria-label="Compare days"
      title="Compare a time across days"
      @click="$emit('compare')"
    >
      <v-icon :icon="mdiChartBar" size="19" color="primary" /><span>Compare</span>
    </button>
    <button
      ref="historyButton"
      type="button"
      class="schedule-button"
      aria-label="Recent changes"
      title="Recent changes"
      :aria-expanded="historyOpen"
      @click="$emit('toggleHistory')"
    >
      <v-icon :icon="mdiHistory" size="21" color="primary" /><span>History</span>
    </button>
  </div>
</template>

<style scoped>
.toolbar {
  min-height: var(--toolbar-height);
  gap: 10px;
  border-bottom: 1px solid rgb(var(--v-theme-divider));
}

.schedule-button {
  gap: 6px;
  height: var(--control-size);
  min-width: var(--control-size);
  font-weight: 700;
  transition: background 0.15s;
}

@container board (max-width: 1180px) {
  .schedule-button {
    padding-inline: 0;
  }
  .schedule-button span {
    display: none;
  }
  .toolbar {
    gap: 7px;
  }
}

@media (max-width: 959.98px) {
  .toolbar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    min-height: 0;
    border: 0;
  }

  .schedule-button {
    height: 100%;
    flex-direction: column;
    gap: 3px;
    font-size: 11px;
  }
}

@media (min-width: 375px) and (max-width: 959.98px) {
  .schedule-button {
    padding-inline: 7px;
  }
  .schedule-button span {
    display: inline;
  }
}

@media (max-width: 374.98px) {
  .toolbar {
    gap: 5px;
  }
}
</style>
