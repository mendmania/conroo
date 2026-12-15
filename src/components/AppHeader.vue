<script setup lang="ts">
import {
  mdiAccessPointOff,
  mdiCalendarBlankOutline,
  mdiClockOutline,
  mdiWeatherNight,
  mdiWhiteBalanceSunny,
} from '@mdi/js'
import { useTheme } from 'vuetify'
import { formatClock, TIME_ZONE } from '../domain/schedule'
import type { ConnectionStatus } from '../services/timeSlotsApi'
import { themeStorageKey } from '../plugins/vuetify'
import TerminalScene from './TerminalScene.vue'

const theme = useTheme()
function toggleTheme() {
  const name = theme.current.value.dark ? 'light' : 'dark'
  theme.change(name)
  try {
    localStorage.setItem(themeStorageKey, name)
  } catch {
    // A private browser may disable storage. Keep the new theme for this visit.
  }
}

defineProps<{
  range: string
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
  <header class="app-header overflow-hidden">
    <div class="page-width header-content d-flex flex-column justify-space-evenly">
      <TerminalScene />
      <div class="brand">
        <img class="logo mr-auto" src="../assets/conroo-logo.svg" alt="CONROO" />
        <span
          v-if="lastEventReceivedAt !== null"
          class="timestamp"
          title="Last valid event received"
        >
          <v-icon :icon="mdiClockOutline" size="16" />
          Last update {{ formatClock(lastEventReceivedAt) }} {{ TIME_ZONE }}
        </span>
        <span v-if="status" role="status" class="connection" :class="status">
          <v-icon v-if="status === 'disconnected'" :icon="mdiAccessPointOff" size="16" />
          <span v-else class="dot rounded-circle"></span>
          {{ labels[status] }}
        </span>
        <button
          class="icon-button theme-switch flex-shrink-0"
          type="button"
          aria-label="Dark mode"
          :aria-pressed="theme.current.value.dark"
          :title="theme.current.value.dark ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="toggleTheme"
        >
          <v-icon
            :icon="theme.current.value.dark ? mdiWhiteBalanceSunny : mdiWeatherNight"
            size="20"
          />
        </button>
      </div>
      <div>
        <h1>Time slot capacity</h1>
        <p v-if="range" class="date-range">
          <v-icon :icon="mdiCalendarBlankOutline" />
          {{ range }}
        </p>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  color: #fff;
  background: rgb(var(--v-theme-masthead));
  padding-bottom: 48px;
  margin-bottom: -48px;
}

.header-content {
  position: relative;
  isolation: isolate;
  min-height: var(--masthead-height);
  gap: 6px;
}

.brand,
.timestamp,
.connection,
.date-range {
  display: flex;
  align-items: center;
}

.brand {
  gap: 14px;
}
.theme-switch {
  color: #e6eaff;
  background: #ffffff0c;
  border: 1px solid #ffffff2b;
  transition: background 0.15s;
}
.theme-switch:hover {
  background: #ffffff22;
}
.app-header button:focus-visible {
  outline-color: #91e9ff;
}

.logo {
  width: 150px;
  filter: brightness(0) invert(1);
}

.connection {
  font-size: 14px;
  font-weight: 700;
  gap: 9px;
  padding: 4px 13px;
  color: #ebeaff;
  background: #ffffff10;
  border: 1px solid #ffffff24;
  border-radius: 30px;
}

.dot {
  width: 7px;
  height: 7px;
  background: currentColor;
  box-shadow: 0 0 0 4px #ffffff15;
}

.live {
  color: #72f4cf;
  background: #28ebbb14;
  border-color: #4ff6d23d;
}

.live .dot {
  box-shadow: 0 0 0 4px #55f9cc23;
}

.reconnecting,
.disconnected {
  color: #ffd983;
}

.timestamp,
.date-range {
  gap: 8px;
  color: #dadffb;
  font-weight: 600;
}

.timestamp {
  line-height: 20px;
  font-size: 14px;
}

h1 {
  font-size: clamp(30px, 4.1dvh, 38px);
  line-height: 1.16;
  letter-spacing: -0.035em;
  font-weight: 800;
}

.date-range {
  margin-top: 7px;
  font-size: 16px;
  line-height: 22px;
}

.date-range .v-icon {
  font-size: 19px;
  color: #aabadf;
}

@media (max-width: 1150px) {
  .brand {
    gap: 9px;
  }
  .timestamp {
    background: #0d103cea;
    border-radius: 6px;
    padding: 2px 6px;
  }
}

@media (max-width: 959.98px) {
  .app-header .header-content {
    padding-inline: calc(var(--gutter) + var(--panel-padding));
  }

  .logo {
    width: min(34vw, 136px);
  }

  .connection {
    font-size: 13px;
    padding: 3px 11px;
  }

  h1 {
    font-size: clamp(22px, 6.1vw, 29px);
  }

  .date-range {
    margin-top: 6px;
    gap: 6px;
    font-size: 14px;
    line-height: 18px;
    max-width: 58%;
  }

  .date-range .v-icon {
    font-size: 16px;
  }
}

@media (max-width: 699px) {
  .timestamp {
    display: none;
  }
}

@media (max-width: 374px) {
  .brand,
  .connection {
    gap: 6px;
  }
  .connection {
    font-size: 12px;
    padding-inline: 7px;
  }
  .logo {
    width: 30vw;
  }
  .theme-switch {
    --control-size: 40px;
  }
}
</style>
