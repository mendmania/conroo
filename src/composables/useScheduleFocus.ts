import {
  inject,
  nextTick,
  provide,
  toValue,
  watchPostEffect,
  type InjectionKey,
  type MaybeRefOrGetter,
  type TemplateRef,
} from 'vue'

type Target = 'compare' | 'history' | number
const targetsKey: InjectionKey<Map<Target, HTMLElement>> = Symbol('scheduleFocus')

// Keep focus targets local to the schedule, even when its layout is replaced.
export function provideScheduleFocus() {
  const targets = new Map<Target, HTMLElement>()
  provide(targetsKey, targets)

  return async function focusTarget(target: Target, opener?: HTMLElement | null) {
    await nextTick()
    const element = opener?.isConnected ? opener : targets.get(target)
    element?.focus({ preventScroll: true })
    if (typeof target === 'number') {
      element?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }
}

export function useScheduleTarget(
  element: TemplateRef<HTMLElement>,
  target: MaybeRefOrGetter<Target | undefined>,
) {
  const targets = inject(targetsKey)
  watchPostEffect((onCleanup) => {
    const key = toValue(target)
    const node = element.value
    if (!targets || !node || key === undefined) return
    targets.set(key, node)
    onCleanup(() => {
      if (targets.get(key) === node) targets.delete(key)
    })
  })
}
