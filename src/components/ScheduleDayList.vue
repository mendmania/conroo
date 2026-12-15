<script setup lang="ts">
import { mdiChartBar } from '@mdi/js'
import { computed, onMounted, useTemplateRef, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { useScheduleTarget } from '../composables/useScheduleFocus'
import { formatInterval, TIME_ZONE, type Schedule } from '../domain/schedule'
import type { Category } from '../domain/timeSlots'
import CapacityCell from './CapacityCell.vue'
import CapacityLegend from './CapacityLegend.vue'
import TimeButton from './TimeButton.vue'

const props = defineProps<{
  days: Schedule['days']
  guideId: number | null
  highlightedSlotId: number | null
}>()
defineEmits<{ compare: [interval?: string]; focusSlot: [id: number | null] }>()
const selectedKey = defineModel<string>()
const category = defineModel<Category | null>('category', { required: true })
const selectedDay = computed(
  () => props.days.find((day) => day.key === selectedKey.value) ?? props.days[0],
)
const dayGroup = useTemplateRef('dayGroup')
const dayButtons = useTemplateRef('dayButtons')
const { width } = useDisplay()
useScheduleTarget(useTemplateRef('compareButton'), 'compare')

function dayButton(key: string) {
  const element = dayButtons.value?.find((button) => button?.value === key)?.$el
  return element instanceof HTMLButtonElement ? element : undefined
}

function revealDay() {
  const group = dayGroup.value
  const day = selectedDay.value
  if (!day || !group || group.scrollWidth <= group.clientWidth) return
  dayButton(day.key)?.scrollIntoView({ inline: 'nearest', block: 'nearest' })
}

onMounted(revealDay)
watch([() => selectedDay.value?.key, width], revealDay, { flush: 'post' })

function selectDay(index: number) {
  const day = props.days[index]
  if (!day) return
  selectedKey.value = day.key
  dayButton(day.key)?.focus()
}
</script>

<template>
  <div class="day-controls">
    <div ref="dayGroup" class="days d-flex overflow-x-auto" role="group" aria-label="Schedule day">
      <v-btn
        v-for="(day, index) in days"
        :key="day.key"
        ref="dayButtons"
        :value="day.key"
        :aria-label="day.label"
        :ripple="false"
        :aria-pressed="selectedDay?.key === day.key"
        :color="selectedDay?.key === day.key ? 'primary' : 'background'"
        @click="selectedKey = day.key"
        @keydown.left.prevent="selectDay(index === 0 ? days.length - 1 : index - 1)"
        @keydown.right.prevent="selectDay((index + 1) % days.length)"
        @keydown.home.prevent="selectDay(0)"
        @keydown.end.prevent="selectDay(days.length - 1)"
      >
        <time :datetime="day.key"
          >{{ day.shortWeekday }} <strong>{{ day.dayNumber }}</strong></time
        >
      </v-btn>
    </div>

    <CapacityLegend v-if="selectedDay" v-model="category" :slots="selectedDay.slots" />
  </div>
  <template v-if="selectedDay">
    <table class="day-list w-100 text-left" :aria-label="'Time slots for ' + selectedDay.label">
      <thead>
        <tr>
          <th scope="col">Time ({{ TIME_ZONE }})</th>
          <th scope="col">
            <div class="capacity-heading d-flex align-center justify-space-between">
              Current / maximum
              <button
                ref="compareButton"
                type="button"
                class="compare d-flex align-center justify-space-between text-primary"
                aria-label="Compare days"
                @click="$emit('compare')"
              >
                <v-icon :icon="mdiChartBar" size="17" /> Compare
              </button>
            </div>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="slot in selectedDay.slots"
          :key="slot.id"
          :class="{ guide: slot.id === guideId }"
        >
          <th scope="row">
            <TimeButton :interval="formatInterval(slot)" @compare="$emit('compare', $event)" />
          </th>
          <td>
            <CapacityCell
              :time-slot="slot"
              :category="category"
              :changed="slot.id === highlightedSlotId"
              :located="slot.id === guideId"
              @focus-slot="$emit('focusSlot', $event)"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </template>
</template>

<style scoped>
.day-controls {
  position: sticky;
  top: 0;
  z-index: 2;
  background: rgb(var(--v-theme-surface));
  padding: 9px 0 4px;
}
.days {
  gap: 7px;
  padding: 5px;
  margin: -5px -5px 4px;
  scroll-padding-inline: 5px;
}

.days .v-btn {
  flex: 1 0 var(--control-size);
  padding-inline: 2px;
  min-width: var(--control-size);
  height: 56px;
  border-radius: 11px;
  font-size: 13px;
}

time {
  line-height: 18px;
  font-weight: 600;
}

time strong {
  display: block;
  font-size: 18px;
  font-weight: 800;
  line-height: 22px;
}

.days .v-btn[aria-pressed='true'] {
  --v-hover-opacity: 0;
}

.day-list {
  /* Reserve the update, day buttons, legend and column headings before sizing ten rows. */
  --interval-height: clamp(
    41px,
    (100dvh - var(--masthead-height) - 2 * var(--panel-padding) - 233px - var(--bottom-gap)) / 10,
    60px
  );
  border-spacing: 0;
  font-size: 14px;
  line-height: 20px;
}

.day-list th:first-child {
  width: clamp(104px, 30vw, 200px);
  padding-right: 8px;
}

.day-list thead th {
  height: var(--control-size);
  font-size: 13px;
  line-height: 18px;
  color: rgb(var(--v-theme-muted));
  font-weight: 700;
}

.capacity-heading,
.compare {
  gap: 3px;
}
.compare {
  font-size: 12px;
  font-weight: 800;
  height: var(--control-size);
  padding-inline: 4px;
}
.day-list tbody tr > * {
  border-top: 1px solid rgba(var(--v-theme-divider), 0.8);
}
.day-list tbody tr.guide {
  background: rgb(var(--v-theme-guide));
  color: rgb(var(--v-theme-primary));
}
.day-list tbody tr.guide th {
  font-weight: 800;
}
.day-list tbody th {
  height: var(--interval-height);
  font-weight: 650;
}

.day-list .capacity {
  min-height: calc(var(--interval-height) - var(--cell-gap));
  scroll-margin-top: 142px;
}

@media (max-width: 374.98px) {
  .day-list thead th {
    font-size: 11px;
  }
  .compare {
    font-size: 11px;
    padding-inline: 1px;
  }
  .compare .v-icon {
    display: none;
  }
}
@media (max-width: 359px) {
  .days {
    gap: 5px;
  }
  .day-list {
    font-size: 13px;
  }
  .day-list th:first-child {
    width: 94px;
  }
}
</style>
