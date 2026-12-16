<script setup lang="ts">
import { mdiCrosshairsGps, mdiPulse } from '@mdi/js'
import { formatDay, formatInterval, formatClock, TIME_ZONE } from '../domain/schedule'
import type { LatestChange } from '../composables/useTimeSlots'
import CapacityCell from './CapacityCell.vue'

defineProps<{ change: LatestChange | null }>()
defineEmits<{ show: [id: number] }>()
</script>

<template>
  <section aria-label="Latest change" class="latest">
    <button
      v-if="change"
      type="button"
      title="View latest change"
      aria-label="View latest change"
      aria-describedby="change-time change-capacity change-received"
      @click="$emit('show', change.slot.id)"
    >
      <span class="label text-primary text-no-wrap"><v-icon :icon="mdiPulse" />Latest change</span>
      <span id="change-received" class="d-md-none text-muted text-right">
        {{ formatClock(change.receivedAt) }} {{ TIME_ZONE }}
      </span>
      <span id="change-time" :key="change.sequence" class="interval text-left">
        {{ formatDay(change.slot.startTime) }} · {{ formatInterval(change.slot) }}
      </span>
      <CapacityCell id="change-capacity" :time-slot="change.slot" compact />
      <v-icon class="arrow" :icon="mdiCrosshairsGps" color="primary" size="18" />
    </button>
    <div v-else class="waiting text-muted">
      <v-icon :icon="mdiPulse" size="20" /> Waiting for the first change
    </div>
  </section>
</template>

<style scoped>
button,
.waiting,
.label {
  display: flex;
  align-items: center;
  gap: 8px;
}
button,
.waiting {
  width: 100%;
  min-height: var(--control-size);
  padding: 8px 12px;
  border-radius: 11px;
  font-size: 14px;
  font-weight: 650;
  line-height: 20px;
  background: rgb(var(--v-theme-guide));
}
button {
  gap: 12px;
  transition: background 150ms;
}
button:hover {
  background: rgb(var(--v-theme-accent-soft));
}
.label {
  font-weight: 800;
}
.label .v-icon {
  font-size: 20px;
}
.interval {
  border-left: 1px solid rgb(var(--v-theme-divider));
  padding-left: 12px;
  animation: arrive 240ms ease-out;
}
@keyframes arrive {
  from {
    opacity: 0.45;
    transform: translateY(-4px);
  }
}
#change-received {
  font-size: calc(1em - 1px);
}
@media (min-width: 960px) {
  @container board (max-width: 1130px) {
    button,
    .waiting {
      font-size: 13px;
      gap: 8px;
      padding: 7px 9px;
    }
    .interval {
      padding-left: 8px;
    }
    .label .v-icon,
    .arrow {
      display: none;
    }
  }
}
@media (max-width: 959.98px) {
  button,
  .waiting {
    min-height: 66px;
    padding: 9px 12px;
    font-size: 13px;
  }
  button {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 3px 6px;
  }
  .label {
    font-size: calc(1em + 1px);
    gap: 6px;
  }
  .label .v-icon {
    font-size: 18px;
  }
  .interval {
    padding: 0;
    border: 0;
  }
  .capacity {
    justify-self: end;
  }
  .arrow {
    display: none;
  }
}
@media (max-width: 419.98px) {
  button,
  .waiting {
    padding: 8px;
    gap: 3px 4px;
    font-size: 12px;
  }
  .label {
    gap: 4px;
  }
  .label .v-icon {
    font-size: 16px;
  }
  .capacity.compact {
    padding-inline: 5px;
  }
}
@media (max-width: 359.98px) {
  button {
    font-size: 11px;
    gap: 3px;
  }
  .label .v-icon {
    display: none;
  }
  .capacity.compact {
    padding-inline: 3px;
    gap: 3px;
  }
}
</style>
