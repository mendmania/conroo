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
  <div v-if="!changes.length" class="empty justify-items-center ga-4">
    <v-icon :icon="mdiPulse" size="32" />
    <p>Waiting for the first change</p>
  </div>
  <template v-else>
    <p>Choose a change to find its current slot.</p>
    <ol>
      <li v-for="(change, index) in changes" :key="change.sequence">
        <button type="button" class="w-100 text-left ga-2" @click="$emit('show', change.slot.id)">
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
              :class="change.previous.category"
              size="13"
            />
            <span class="d-sr-only">{{ change.previous.category }}</span>
            {{ change.previous.currentCapacity }}
            <v-icon :icon="mdiArrowRight" size="18" /><span class="d-sr-only">to</span>
            <v-icon
              :icon="categories[change.slot.category].icon"
              :class="change.slot.category"
              size="13"
            />
            <span class="d-sr-only">{{ change.slot.category }}</span>
            <strong>{{ change.slot.currentCapacity }} / {{ change.slot.maxCapacity }}</strong>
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
  color: #bbc6e8;
  font-size: 13px;
  margin: 0 4px 14px;
  line-height: 1.45;
}
.empty {
  display: grid;
  margin-top: 12vh;
  color: #7afbe5;
}
ol {
  list-style: none;
  display: grid;
  gap: 10px;
  margin: 4px 4px 16px;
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
  background: #1c2451;
  border: 1px solid #384174;
  border-radius: 14px;
  padding: 13px 15px;
  font-size: 15px;
  font-weight: 700;
  transition: background 0.18s;
}
li:first-child button {
  border-color: #62d8ca;
  background: #202b63;
}
li button:hover {
  background: #29356a;
}
li button:focus-visible {
  outline-color: #80ffe9;
}
.stamp,
.values {
  display: flex;
  align-items: center;
  gap: 7px;
}
.stamp {
  color: #bfcbed;
  font-size: 12px;
  min-height: 21px;
}
.stamp span {
  background: #89ffdc1a;
  color: #80ffe2;
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 11px;
}
.location {
  font-weight: 800;
}
.values {
  border-top: 1px solid #ffffff1c;
  padding-top: 9px;
  color: #c3cce9;
}
.values strong {
  color: #fff;
  font-size: 17px;
  font-weight: 800;
}
.green {
  color: #56e4c0;
}
.yellow {
  color: #ffcc60;
}
.red {
  color: #ff829d;
}
.delta {
  font-size: 13px;
  background: #ffffff13;
  border-radius: 7px;
  color: #fff;
  padding: 2px 8px;
}
</style>
