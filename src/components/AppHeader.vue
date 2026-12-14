<script setup lang="ts">
import { mdiAccessPoint, mdiAccessPointOff } from '@mdi/js'
import { formatClock, TIME_ZONE } from '../domain/schedule'
import type { ConnectionStatus } from '../services/timeSlotsApi'

defineProps<{
  status: ConnectionStatus | null
  lastEventReceivedAt: number | null
}>()

const labels: Record<ConnectionStatus, string> = {
  connecting: 'Connecting',
  live: 'Live',
  reconnecting: 'Reconnecting',
  disconnected: 'Disconnected',
}
</script>

<template>
  <header class="app-header bg-primary">
    <div class="page-width header-content">
      <img class="logo" src="../assets/conroo-logo.svg" alt="CONROO" />
      <h1>Time slot capacity</h1>
      <span v-if="status" role="status" class="connection" :class="status">
        <v-icon :icon="status === 'disconnected' ? mdiAccessPointOff : mdiAccessPoint" />
        {{ labels[status] }}
      </span>
      <span v-if="lastEventReceivedAt !== null" class="timestamp" title="Last valid event received">
        Last update {{ formatClock(lastEventReceivedAt) }} {{ TIME_ZONE }}
      </span>
    </div>
  </header>
</template>

<style scoped>
.header-content {
  height: var(--header-height);
  padding-inline: var(--inner-padding);
  display: flex;
  align-items: center;
  gap: clamp(18px, 2vw, 32px);
  color: white;
}

.logo {
  width: clamp(148px, 13.6vw, 196px);
  height: auto;
  filter: brightness(0) invert(1);
}

h1,
.timestamp {
  padding-left: clamp(18px, 2vw, 32px);
  border-left: 1px solid #ffffff80;
}

h1 {
  font-size: clamp(20px, 1.95vw, 30px);
  font-weight: 700;
  line-height: 1.1;
}

.connection {
  display: flex;
  gap: 9px;
  align-items: center;
  margin-left: auto;
  font-size: clamp(16px, 1.5vw, 24px);
  font-weight: 700;
}

.connection .v-icon {
  font-size: 1.8em;
  color: #ddd8f4;
}
.live .v-icon {
  color: rgb(var(--v-theme-accent));
}
.reconnecting .v-icon,
.disconnected .v-icon {
  color: #ffd680;
}
.timestamp {
  font-size: clamp(14px, 1.3vw, 20px);
  font-weight: 500;
}
@media (max-width: 959.98px) {
  h1,
  .timestamp {
    display: none;
  }
  .logo {
    width: clamp(106px, 35vw, 155px);
  }
  .connection {
    gap: 6px;
    font-size: var(--cell-font);
  }
  .connection .v-icon {
    font-size: 1.6em;
  }
}
</style>
