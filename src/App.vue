<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { mdiCalendarBlankOutline, mdiCalendarRemoveOutline, mdiCloudOffOutline } from '@mdi/js'
import AppHeader from './components/AppHeader.vue'
import LatestChange from './components/LatestChange.vue'
import ScheduleDayList from './components/ScheduleDayList.vue'
import ScheduleTable from './components/ScheduleTable.vue'
import { categories } from './components/categories'
import { useTimeSlots } from './composables/useTimeSlots'
import { buildSchedule } from './domain/schedule'

const {
  slots,
  loadState,
  connectionStatus,
  lastEventReceivedAt,
  latestChange,
  highlightedSlotId,
  retry,
} = useTimeSlots()
const { mdAndUp } = useDisplay()
const selectedDayKey = ref<string>()
const schedule = computed(() => buildSchedule(slots.value))
</script>

<template>
  <v-app>
    <AppHeader
      :status="slots.length ? connectionStatus : null"
      :last-event-received-at="lastEventReceivedAt"
    />
    <v-main class="page-width">
      <h1 v-if="!mdAndUp">Time slot capacity</h1>
      <div v-if="loadState === 'loading'" class="loading" role="status">
        <span class="sr-only">Loading time slots…</span>
        <v-skeleton-loader type="heading, table-thead, table-tbody" aria-hidden="true" />
      </div>
      <section v-else-if="loadState === 'error'" class="notice" role="alert">
        <v-icon :icon="mdiCloudOffOutline" size="40" />
        <h2>Couldn’t load time slots</h2>
        <p>Check your connection and try again.</p>
        <v-btn color="primary" @click="retry">Try again</v-btn>
      </section>
      <section v-else-if="!slots.length" class="notice">
        <v-icon :icon="mdiCalendarRemoveOutline" size="40" />
        <h2>No time slots</h2>
        <p>The schedule is empty. Check again later.</p>
        <v-btn color="primary" @click="retry">Refresh</v-btn>
      </section>
      <template v-else>
        <div v-if="connectionStatus === 'disconnected'" class="offline">
          <span>Live updates stopped. Showing the last received values.</span>
          <v-btn color="primary" @click="retry">Reconnect</v-btn>
        </div>
        <div class="overview">
          <h2 class="date-range">
            <v-icon :icon="mdiCalendarBlankOutline" />
            {{ schedule.range }}
          </h2>
          <LatestChange :change="latestChange" />
        </div>

        <ScheduleTable
          v-if="mdAndUp"
          :schedule="schedule"
          :highlighted-slot-id="highlightedSlotId"
        />
        <ScheduleDayList
          v-else
          v-model="selectedDayKey"
          :days="schedule.days"
          :highlighted-slot-id="highlightedSlotId"
        />

        <footer class="legend" aria-label="Capacity legend">
          <strong>Current / maximum</strong>
          <span v-for="(category, color) in categories" :key="color">
            <v-icon :icon="category.icon" :color="'category-' + color" />
            {{ category.label }}
          </span>
        </footer>
      </template>
    </v-main>
  </v-app>
</template>

<style scoped>
.overview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: var(--overview-height);
  padding: 16px var(--inner-padding);
  gap: 16px;
}

.date-range {
  display: flex;
  align-items: center;
  text-wrap: balance;
  gap: 0.44em;
  font-size: clamp(26px, 3.2vw, 48px);
  line-height: 1.22;
  letter-spacing: -0.028em;
  font-weight: 800;
}
.date-range .v-icon {
  font-size: 1.1em;
}

.legend {
  display: flex;
  gap: 1.9em;
  align-items: center;
  min-height: var(--legend-height);
  font-size: var(--cell-font);
  font-weight: 600;
}
.legend strong {
  padding-right: 1.6em;
  border-right: 1px solid #c3c2d1;
}
.legend span {
  display: flex;
  align-items: center;
  gap: 0.55em;
}
.legend .v-icon {
  font-size: 1.16em;
}

.loading {
  padding-block: 28px;
}
.notice {
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 12vh 0;
  text-align: center;
}
.notice p {
  color: rgb(var(--v-theme-muted));
  margin-bottom: 8px;
}
.offline {
  margin-top: 16px;
  border-radius: 10px;
  background: #fff4d9;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
  font-weight: 600;
}
@media (max-width: 959.98px) {
  h1 {
    margin: 14px var(--inner-padding) 8px;
    font-size: clamp(26px, 8vw, 32px);
    line-height: 1.24;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  .overview {
    align-items: stretch;
    flex-direction: column;
    min-height: auto;
    padding: 0;
    margin-bottom: 16px;
    gap: 20px;
  }
  .date-range {
    font-size: 1.2em;
    font-weight: 600;
    letter-spacing: 0;
    color: rgb(var(--v-theme-secondary));
    margin-inline: var(--inner-padding);
  }
  .date-range .v-icon {
    font-size: 1.3em;
  }
  .legend {
    justify-content: space-evenly;
    gap: 6px;
    min-height: 58px;
  }
  .legend strong {
    display: none;
  }
  .offline {
    margin-bottom: 10px;
  }
}
</style>
