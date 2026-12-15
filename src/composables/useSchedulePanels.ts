import { computed, nextTick, ref, type Ref } from 'vue'
import { useDisplay } from 'vuetify'
import { formatInterval, type Schedule } from '../domain/schedule'
import type { LatestChange } from './useTimeSlots'

type Panel = 'history' | 'compare'

export function useSchedulePanels(schedule: Ref<Schedule>, latestChange: Ref<LatestChange | null>) {
  const { width } = useDisplay()
  const panel = ref<Panel | null>(null)
  const historyDocked = computed(() => panel.value === 'history' && width.value >= 1320)
  const interval = ref('')
  let opener: HTMLElement | null = null

  function openPanel(name: Panel) {
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    panel.value = name
  }

  async function closePanel() {
    if (!panel.value) return
    panel.value = null
    await nextTick()
    opener?.focus({ preventScroll: true })
  }

  function toggleHistory() {
    if (panel.value === 'history') closePanel()
    else openPanel('history')
  }

  function defaultInterval() {
    const latest = latestChange.value?.slot
    return latest ? formatInterval(latest) : (schedule.value.rows[0]?.interval ?? '')
  }

  function openComparison(time?: string) {
    interval.value = time || interval.value || defaultInterval()
    openPanel('compare')
  }

  return { panel, historyDocked, interval, toggleHistory, openComparison, closePanel }
}
