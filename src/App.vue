<script setup lang="ts">
import { computed } from 'vue'
import { useTimeSlots } from './composables/useTimeSlots'
import { buildSchedule } from './domain/schedule'

const { slots, loadState, connectionStatus, retry } = useTimeSlots()
const schedule = computed(() => buildSchedule(slots.value))
</script>

<template>
  <v-app>
    <v-main>
      <h1>Time slot capacity</h1>
      <div v-if="loadState === 'loading'" role="status">Loading time slots…</div>
      <div v-else-if="loadState === 'error'" role="alert">
        Could not load time slots.
        <v-btn color="primary" @click="retry">Try again</v-btn>
      </div>
      <div v-else-if="!slots.length">
        No time slots
        <v-btn color="primary" @click="retry">Refresh</v-btn>
      </div>
      <template v-else>
        <p>{{ schedule.range }} · {{ connectionStatus }}</p>
        <ul>
          <li v-for="slot in slots" :key="slot.id">
            {{ slot.id }} · {{ slot.currentCapacity }} / {{ slot.maxCapacity }} ·
            {{ slot.category }}
          </li>
        </ul>
      </template>
    </v-main>
  </v-app>
</template>
