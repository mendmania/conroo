<script setup lang="ts">
import { mdiArrowRight, mdiChevronRight, mdiPulse } from '@mdi/js'
import { HISTORY_LIMIT, type LatestChange } from '../composables/useTimeSlots'
import { formatClock, formatDay, formatInterval, TIME_ZONE } from '../domain/schedule'
import { categories } from './categories'

defineProps<{ changes: LatestChange[] }>()
defineEmits<{ show: [id: number] }>()

function delta(change: LatestChange) {
  const amount = change.slot.currentCapacity - change.previous.currentCapacity
  if (!amount) return 'Category'
  return amount > 0 ? '+' + amount : String(amount)
}
</script>

<template>
  <div v-if="!changes.length" class="empty justify-items-center ga-3">
    <v-icon :icon="mdiPulse" size="32" color="primary" />
    <p>Waiting for the first change</p>
  </div>
  <template v-else>
    <p>Select a change to view its slot.</p>
    <ol>
      <li v-for="(change, index) in changes" :key="change.sequence">
        <button type="button" class="w-100 text-left ga-1" @click="$emit('show', change.slot.id)">
          <span class="stamp">
            {{ formatClock(change.receivedAt) }} {{ TIME_ZONE }}
            <span v-if="!index">Latest</span>
            <v-icon class="ml-auto" :icon="mdiChevronRight" size="18" />
          </span>
          <span class="location"
            >{{ formatDay(change.slot.startTime) }} · {{ formatInterval(change.slot) }}</span
          >
          <span class="values">
            <v-icon
              :icon="categories[change.previous.category].icon"
              :color="'category-' + change.previous.category"
              size="13"
            />
            <span class="d-sr-only">{{ change.previous.category }}</span>
            {{ change.previous.currentCapacity }}
            <v-icon :icon="mdiArrowRight" size="18" /><span class="d-sr-only">to</span>
            <v-icon
              :icon="categories[change.slot.category].icon"
              :color="'category-' + change.slot.category"
              size="13"
            />
            <span class="d-sr-only">{{ change.slot.category }}</span>
            <span>
              <strong>{{ change.slot.currentCapacity }}</strong> / {{ change.slot.maxCapacity }}
            </span>
            <span class="delta ml-auto">{{ delta(change) }}</span>
          </span>
        </button>
      </li>
    </ol>
    <p>Up to {{ HISTORY_LIMIT }} changes from this session.</p>
  </template>
</template>

<style scoped>
p {
  color: rgb(var(--v-theme-muted));
  font-size: 13px;
  margin: 0 4px 12px;
  line-height: 1.45;
}
.empty {
  display: grid;
  margin-top: 12vh;
}
ol {
  list-style: none;
  display: grid;
  gap: 8px;
  margin: 6px 4px 14px;
}
li {
  animation: arrive 270ms ease-out;
}
@keyframes arrive {
  from {
    transform: translateY(-6px);
    opacity: 0.65;
  }
}
button {
  display: grid;
  border: 1px solid rgb(var(--v-theme-divider));
  border-radius: 12px;
  padding: 10px 13px;
  font-size: 15px;
  font-weight: 700;
  transition:
    background-color 180ms,
    border-color 180ms;
}
li:first-child button {
  border-color: rgba(var(--v-theme-primary), 0.5);
  background: rgb(var(--v-theme-guide));
}
li button:hover {
  background: rgb(var(--v-theme-accent-soft));
  border-color: rgb(var(--v-theme-primary));
}
.stamp,
.values {
  display: flex;
  align-items: center;
  gap: 7px;
  color: rgb(var(--v-theme-muted));
}
.stamp {
  font-size: 12px;
  min-height: 20px;
}
.stamp span {
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
  border-radius: 20px;
  padding: 1px 7px;
  font-size: 11px;
}
.location {
  font-weight: 800;
}
.values {
  white-space: nowrap;
  font-size: 14px;
}
.values strong {
  color: rgb(var(--v-theme-on-surface));
  font-size: 17px;
  font-weight: 800;
}
.delta {
  font-size: 12px;
  background: rgba(var(--v-theme-on-surface), 0.06);
  border-radius: 6px;
  color: rgb(var(--v-theme-on-surface));
  padding: 2px 7px;
}
</style>
