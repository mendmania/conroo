<script setup lang="ts">
import { nextTick, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { mdiClose } from '@mdi/js'

const props = defineProps<{ title: string; icon: string; inline?: boolean; history?: boolean }>()
defineEmits<{ close: [] }>()
const panel = useTemplateRef<HTMLElement>('panel')
const closeButton = useTemplateRef<HTMLButtonElement>('closeButton')

watch(panel, async (el) => {
  if (el instanceof HTMLDialogElement) el.showModal()
  if (el) {
    await nextTick()
    closeButton.value?.focus({ preventScroll: true })
  }
})
onBeforeUnmount(() => {
  if (panel.value instanceof HTMLDialogElement) panel.value.close()
})
</script>

<template>
  <component
    :is="props.inline ? 'aside' : 'dialog'"
    ref="panel"
    :aria-label="title"
    class="panel pa-0 overflow-hidden"
    :class="{ history }"
    @cancel.prevent="$emit('close')"
    @keydown.esc.stop.prevent="$emit('close')"
    @click.self="!inline && $emit('close')"
  >
    <div class="inner d-flex flex-column">
      <header class="d-flex align-center">
        <v-icon :icon="icon" size="23" />
        <h2>{{ title }}</h2>
        <button
          ref="closeButton"
          class="icon-button ml-auto"
          type="button"
          :aria-label="'Close ' + title.toLowerCase()"
          @click="$emit('close')"
        >
          <v-icon :icon="mdiClose" size="22" />
        </button>
      </header>
      <div class="content overflow-y-auto">
        <slot />
      </div>
    </div>
  </component>
</template>

<style scoped>
.panel {
  color: rgb(var(--v-theme-on-surface));
  background: rgb(var(--v-theme-surface));
  border: 0;
  border-radius: var(--panel-radius);
  box-shadow: 0 18px 70px #070f3524;
}
dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(1068px, 96vw);
  max-width: 100%;
  max-height: 94dvh;
  animation: reveal 0.23s ease-out;
}
dialog::backdrop {
  background: #06082b88;
  backdrop-filter: blur(3px);
}
.history {
  color: #f4f5ff;
  background: #111740;
}
dialog.history {
  width: min(370px, 94vw);
  margin-right: max(16px, calc((100vw - var(--page-max-width)) / 2));
  animation-name: slide;
}
aside {
  position: relative;
  min-width: 0;
  animation: slide 0.24s ease-out;
}
.inner {
  max-height: 94dvh;
}
.history .inner {
  height: min(700px, 94dvh);
}
aside .inner {
  position: absolute;
  inset: 0;
  max-height: 100%;
  height: 100%;
}
header {
  padding: 14px 18px 12px 24px;
  gap: 10px;
}
header > .v-icon {
  color: rgb(var(--v-theme-primary));
}
.history header > .v-icon {
  color: #78efdd;
}
h2 {
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.5px;
}
.history h2 {
  font-size: 19px;
}
button:hover {
  background: #838ab124;
}
.history button:focus-visible {
  outline-color: #72f4cf;
}
.content {
  overscroll-behavior: contain;
  padding: 0 24px 24px;
}
.history .content {
  padding: 0 16px 18px;
  scrollbar-width: thin;
  scrollbar-color: #536295 transparent;
}
@keyframes reveal {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}
@keyframes slide {
  from {
    opacity: 0;
    transform: translateX(18px);
  }
}
@media (max-width: 699px) {
  dialog,
  dialog.history {
    width: 100%;
    margin: auto 0 0;
    border-radius: 20px 20px 0 0;
    animation-name: reveal;
  }
  header {
    padding: 10px 12px 8px 18px;
  }
  h2 {
    font-size: 19px;
  }
  .content,
  .history .content {
    padding: 0 14px max(18px, env(safe-area-inset-bottom));
  }
  .history .inner {
    height: min(620px, 86dvh);
  }
}
</style>
