<script setup lang="ts">
import { mdiAccessPointOff, mdiCalendarRemoveOutline, mdiCloudOffOutline } from '@mdi/js'
import { nextTick, useTemplateRef } from 'vue'
import { useDisplay } from 'vuetify'
import type { LoadState } from '../composables/useTimeSlots'

defineProps<{ loadState: LoadState; empty: boolean; disconnected: boolean }>()
defineEmits<{ retry: [] }>()
const { mdAndUp } = useDisplay()
const board = useTemplateRef<HTMLDivElement>('board')

async function focusSlot(id: number) {
  await nextTick()
  const slot = board.value?.querySelector<HTMLElement>(`[data-slot-id="${id}"]`)
  slot?.focus({ preventScroll: true })
  slot?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

defineExpose({ focusSlot })
</script>

<template>
  <div ref="board" class="board">
    <div v-if="loadState === 'loading'" class="loading pt-7" role="status">
      <span class="d-sr-only">Loading time slots…</span>
      <v-skeleton-loader
        type="heading, ossein, table-row-divider@4"
        :types="{ 'table-row': mdAndUp ? 'table-cell@6' : 'table-cell@3' }"
        aria-hidden="true"
      />
    </div>
    <section v-else-if="loadState === 'error'" class="notice" role="alert">
      <v-icon :icon="mdiCloudOffOutline" size="40" />
      <h2>Couldn’t load time slots</h2>
      <p>Check your connection and try again.</p>
      <v-btn color="primary" @click="$emit('retry')">Try again</v-btn>
    </section>
    <section v-else-if="empty" class="notice">
      <v-icon :icon="mdiCalendarRemoveOutline" size="40" />
      <h2>No time slots</h2>
      <p>The schedule is empty. Check again later.</p>
      <v-btn color="primary" @click="$emit('retry')">Refresh</v-btn>
    </section>
    <template v-else>
      <div
        v-if="disconnected"
        class="offline d-flex align-center flex-wrap ga-3 pa-3 mb-3"
        role="alert"
      >
        <v-icon :icon="mdiAccessPointOff" size="26" color="category-yellow" />
        <span><strong>Live updates stopped.</strong> Showing the last received values.</span>
        <v-btn color="primary" @click="$emit('retry')">Reconnect</v-btn>
      </div>
      <slot />
    </template>
  </div>
</template>

<style scoped>
.board {
  container: board / inline-size;
  min-width: 0;
  position: relative;
  padding: 0 var(--panel-padding) var(--panel-padding);
  background: rgb(var(--v-theme-surface));
  border-radius: var(--panel-radius);
  box-shadow:
    0 8px 22px #15285909,
    0 1px 4px #1519470a;
}

.loading :deep(.v-skeleton-loader__heading) {
  max-width: min(47%, 320px);
  height: 21px;
  margin: 0 0 20px;
  border-radius: 6px;
}

.loading :deep(.v-skeleton-loader__ossein) {
  height: 32px;
  background: rgb(var(--v-theme-background));
  border-radius: 8px;
}

.notice {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 12vh 0;
  text-align: center;
}

.notice h2 {
  font-size: 20px;
  letter-spacing: -0.35px;
}

.notice p {
  color: rgb(var(--v-theme-muted));
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 12px;
}

.notice .v-btn,
.offline .v-btn {
  min-height: var(--control-size);
  padding-inline: 21px;
}

.offline {
  position: relative;
  top: 8px;
  border-radius: 12px;
  background: rgb(var(--v-theme-tile-yellow));
  font-size: 14px;
  font-weight: 500;
}

.offline span {
  flex: 1 1 185px;
}

@media (max-width: 959.98px) {
  .board {
    padding-top: var(--panel-padding);
    border-radius: 16px;
  }

  .offline {
    top: 0;
  }
}
</style>
