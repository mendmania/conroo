<script setup lang="ts">
import { mdiPulse } from '@mdi/js'
import { formatDay, formatInterval, formatClock, TIME_ZONE } from '../domain/schedule'
import type { LatestChange } from '../composables/useTimeSlots'
import CapacityCell from './CapacityCell.vue'

defineProps<{ change: LatestChange | null }>()
</script>

<template>
  <section aria-label="Latest change" class="latest" :class="{ waiting: !change }">
    <h2><v-icon :icon="mdiPulse" /> Latest change</h2>
    <template v-if="change">
      <span class="received-at">{{ formatClock(change.receivedAt) }} {{ TIME_ZONE }}</span>
      <span class="interval">
        {{ formatDay(change.slot.startTime) }} · <span>{{ formatInterval(change.slot) }}</span>
      </span>
      <CapacityCell :time-slot="change.slot" compact />
    </template>
    <span v-else class="interval">Waiting for the first change</span>
  </section>
</template>

<style scoped>
.latest {
  display: flex;
  align-items: center;
  gap: 1.1em;
  background: rgb(var(--v-theme-highlight));
  border-radius: 12px;
  font-size: var(--cell-font);
  font-weight: 600;
  padding: 0.8em 1.25em;
}
h2 {
  display: flex;
  align-items: center;
  gap: 0.5em;
  font-size: 1.05em;
  font-weight: 800;
}
h2,
.interval span {
  white-space: nowrap;
}
.v-icon {
  font-size: 1.9em;
}
.interval {
  border-left: 1px solid #14005c55;
  padding-left: 1.1em;
}
.waiting {
  color: rgb(var(--v-theme-muted));
  background: #f7f7fa;
}
.received-at {
  display: none;
}
@media (max-width: 959.98px) {
  .latest {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    padding: 10px 14px;
    gap: 6px;
    font-size: var(--cell-font);
    border-radius: 9px;
    min-height: 76px;
  }
  h2 {
    gap: 0.35em;
  }
  .v-icon {
    font-size: 1.5em;
  }
  .received-at {
    display: block;
    color: rgb(var(--v-theme-secondary));
    font-size: 0.94em;
  }
  .interval {
    padding: 0;
    border: none;
  }
  .waiting .interval {
    grid-column: 1 / -1;
  }
  .capacity {
    justify-self: end;
  }
}
@media (max-width: 359px) {
  .latest {
    padding-inline: 8px;
  }
}
</style>
