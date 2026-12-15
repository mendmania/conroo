import { computed, readonly, ref, type Ref } from 'vue'
import { useDisplay } from 'vuetify'
import { formatInterval, type Schedule } from '../domain/schedule'
import { provideScheduleFocus } from './useScheduleFocus'
import type { LatestChange } from './useTimeSlots'

type Panel = 'history' | 'compare'

export function useSchedulePanels(schedule: Ref<Schedule>, latestChange: Ref<LatestChange | null>) {
  const { width } = useDisplay()
  const focusTarget = provideScheduleFocus()
  const panel = ref<Panel | null>(null)
  const historyDocked = computed(() => panel.value === 'history' && width.value >= 1320)
  const interval = ref('')
  let opener: HTMLButtonElement | null = null

  function openPanel(name: Panel) {
    opener = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null
    panel.value = name
  }

  function closePanel() {
    if (!panel.value) return
    const target = panel.value
    panel.value = null
    return focusTarget(target, opener)
  }

  function focusSlot(id: number) {
    if (!historyDocked.value) panel.value = null
    return focusTarget(id)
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

  return {
    panel: readonly(panel),
    historyDocked,
    interval,
    toggleHistory,
    openComparison,
    closePanel,
    focusSlot,
  }
}
