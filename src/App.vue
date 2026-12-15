<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { mdiChartBar, mdiHistory } from '@mdi/js'
import AppHeader from './components/AppHeader.vue'
import HourComparison from './components/HourComparison.vue'
import RecentChanges from './components/RecentChanges.vue'
import ScheduleBoard from './components/ScheduleBoard.vue'
import ScheduleDayList from './components/ScheduleDayList.vue'
import SchedulePanel from './components/SchedulePanel.vue'
import ScheduleTable from './components/ScheduleTable.vue'
import ScheduleToolbar from './components/ScheduleToolbar.vue'
import { useSchedulePanels } from './composables/useSchedulePanels'
import { useTimeSlots } from './composables/useTimeSlots'
import { buildSchedule } from './domain/schedule'
import type { Category } from './domain/timeSlots'

const {
  slots,
  loadState,
  connectionStatus,
  lastEventReceivedAt,
  changes,
  latestChange,
  highlightedSlotId,
  retry,
} = useTimeSlots()
const schedule = computed(() => buildSchedule(slots.value))
const { panel, historyDocked, interval, toggleHistory, openComparison, closePanel } =
  useSchedulePanels(schedule, latestChange)

const { mdAndUp } = useDisplay()
const board = useTemplateRef('board')
const selectedDayKey = ref<string>()
const category = ref<Category | null>(null)
const focusedId = ref<number | null>(null)
const guideId = computed(() => focusedId.value ?? latestChange.value?.slot.id ?? null)

// A deliberate jump overrides the guides until another change arrives or the grid unmounts.
watch([latestChange, mdAndUp], () => {
  focusedId.value = null
})

function showChange(id: number) {
  const dayKey = schedule.value.dayKeyBySlotId.get(id)
  if (!dayKey) return

  if (!historyDocked.value) panel.value = null
  selectedDayKey.value = dayKey
  category.value = null
  return board.value?.focusSlot(id)
}
</script>

<template>
  <v-app>
    <AppHeader
      :range="schedule.range"
      :status="slots.length ? connectionStatus : null"
      :last-event-received-at="lastEventReceivedAt"
    />
    <v-main class="page-width" :class="{ split: historyDocked }" @keydown.esc="closePanel">
      <ScheduleBoard
        ref="board"
        :load-state="loadState"
        :empty="!slots.length"
        :disconnected="connectionStatus === 'disconnected'"
        @retry="retry"
      >
        <ScheduleToolbar
          v-model:category="category"
          :slots="slots"
          :latest-change="latestChange"
          :history-open="panel === 'history'"
          @show="showChange"
          @compare="openComparison"
          @toggle-history="toggleHistory"
        />
        <ScheduleTable
          v-if="mdAndUp"
          :schedule="schedule"
          :guide-id="guideId"
          :highlighted-slot-id="highlightedSlotId"
          :category="category"
          @compare="openComparison"
          @focus-slot="focusedId = $event"
        />
        <ScheduleDayList
          v-else
          v-model="selectedDayKey"
          v-model:category="category"
          :days="schedule.days"
          :guide-id="guideId"
          :highlighted-slot-id="highlightedSlotId"
          @compare="openComparison"
          @focus-slot="focusedId = $event"
        />
      </ScheduleBoard>

      <SchedulePanel
        v-if="panel === 'history'"
        title="Recent changes"
        :icon="mdiHistory"
        history
        :inline="historyDocked"
        @close="closePanel"
      >
        <RecentChanges :changes="changes" @show="showChange" />
      </SchedulePanel>
      <SchedulePanel
        v-if="panel === 'compare'"
        title="Compare days"
        :icon="mdiChartBar"
        @close="closePanel"
      >
        <HourComparison
          v-model="interval"
          :schedule="schedule"
          :highlighted-slot-id="highlightedSlotId"
          :latest-slot-id="latestChange?.slot.id ?? null"
        />
      </SchedulePanel>
    </v-main>
  </v-app>
</template>

<style scoped>
.split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(310px, 22vw, 354px);
  gap: 16px;
  align-content: start;
}
</style>
