<script setup lang="ts">
import { mdiChartBar } from '@mdi/js'
defineProps<{ interval: string }>()
defineEmits<{ compare: [interval: string] }>()
</script>

<template>
  <button
    type="button"
    class="d-flex align-center justify-space-between w-100 text-no-wrap"
    :aria-label="'Compare ' + interval + ' across days'"
    title="Compare across days"
    @click="$emit('compare', interval)"
  >
    {{ interval }}
    <v-icon class="d-none d-md-inline-flex" :icon="mdiChartBar" size="16" />
  </button>
</template>

<style scoped>
button {
  min-height: 40px;
  border-radius: 6px;
  gap: 3px;
}

button:hover {
  color: rgb(var(--v-theme-primary));
}

.v-icon {
  opacity: 0;
  transition: opacity 0.15s;
}

button:is(:hover, :focus-visible) .v-icon {
  opacity: 1;
}
</style>
