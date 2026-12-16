import { expect, test, type Locator, type Page } from '@playwright/test'

const headers = { 'Access-Control-Allow-Origin': '*' }
function makeSlot(id: number, day: number, hour: number) {
  return {
    id,
    startTime: new Date(Date.UTC(2024, 11, day, hour)).toISOString(),
    endTime: new Date(Date.UTC(2024, 11, day, hour + 1)).toISOString(),
    capacity: { current: 5, maximum: 50 },
    category: 'green',
  }
}

const slots = [makeSlot(1, 2, 8), makeSlot(2, 2, 9), makeSlot(3, 3, 8), makeSlot(4, 3, 9)]

async function openSchedule(page: Page, snapshot = slots) {
  let release: () => void
  const ready = new Promise<void>((resolve) => {
    release = resolve
  })
  let streams = 0
  await page.route('**/timeSlots', (route) => route.fulfill({ headers, json: snapshot }))
  await page.route('**/sse', async (route) => {
    streams++
    await ready
    const events = [28, 28, 17].map((currentCapacity) =>
      JSON.stringify({ id: 4, currentCapacity, category: 'red' }),
    )
    await route.fulfill({
      headers,
      contentType: 'text/event-stream',
      body: 'retry: 60000\n' + events.map((data) => 'data: ' + data + '\n\n').join(''),
    })
  })
  await page.goto('/')
  return { send: () => release(), streams: () => streams }
}

test('mobile history preserves old values and opens the current slot', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const feed = await openSchedule(page)
  await page.getByRole('button', { name: 'Recent changes' }).click()
  const history = page.getByRole('dialog', { name: 'Recent changes' })
  await expect(history).toContainText('Waiting for the first change')
  feed.send()
  const changes = history.getByRole('listitem')
  await expect(changes).toHaveCount(2)
  await expect(changes.first()).toContainText(/Latest.*28.*17\s*\/\s*50.*-11/)
  await expect(changes.last()).toContainText(/green\s*5.*28\s*\/\s*50.*\+23/)
  await changes.last().getByRole('button').click()
  await expect(history).toBeHidden()
  await expect(page.getByRole('button', { name: 'Tue 3 Dec' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  const slot = page.locator('[data-slot-id="4"]')
  await expect(slot).toBeFocused()
  await expect(slot).toContainText(/17\s*\/\s*50/)
})

test('docked history allows repeated jumps and restores focus on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const feed = await openSchedule(page)
  feed.send()
  await page.getByRole('button', { name: 'Green 3' }).click()
  const opener = page.getByRole('button', { name: 'Recent changes', exact: true })
  await opener.click()
  const history = page.getByRole('complementary', { name: 'Recent changes' })
  const change = history.getByRole('listitem').first().getByRole('button')
  const slot = page.locator('[data-slot-id="4"]')

  await change.click()
  await expect(slot).toBeFocused()
  await expect(page.getByRole('button', { name: 'All slots 4', pressed: true })).toBeVisible()
  await change.click()
  await expect(slot).toBeFocused()
  await expect(history).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(history).toBeHidden()
  await expect(opener).toBeFocused()
})

test('history follows the schedule theme while docked and on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const feed = await openSchedule(page)
  await page.getByRole('button', { name: 'Recent changes' }).click()
  const history = page.getByRole('complementary', { name: 'Recent changes' })
  const board = page.locator('.board')
  const background = (element: Locator) =>
    element.evaluate((el) => getComputedStyle(el).backgroundColor)
  const light = await background(board)
  await expect(history).toHaveCSS('background-color', light)

  feed.send()
  await expect(history.getByRole('listitem')).toHaveCount(2)
  const latest = history.getByRole('button', { name: /Latest/ })
  const lightCard = await background(latest)
  await page.getByRole('button', { name: 'Dark mode' }).click()
  await expect(board).not.toHaveCSS('background-color', light)
  const dark = await background(board)
  await expect(history).toHaveCSS('background-color', dark)
  await expect(latest).not.toHaveCSS('background-color', lightCard)
  await expect(history.getByRole('listitem')).toHaveCount(2)

  await page.setViewportSize({ width: 390, height: 844 })
  const dialog = page.getByRole('dialog', { name: 'Recent changes' })
  await expect(dialog).toHaveCSS('background-color', dark)
  await expect(dialog.getByRole('listitem')).toHaveCount(2)
})

test('hour comparison follows the stream and keeps keyboard selection on resize', async ({
  page,
}) => {
  const feed = await openSchedule(page)
  await page.getByRole('button', { name: 'Compare days' }).click()
  const comparison = page.getByRole('dialog', { name: 'Compare days' })
  await comparison.getByRole('radio', { name: '08:00–09:00' }).press('ArrowRight')
  const selected = comparison.getByRole('radio', { name: '09:00–10:00' })
  await expect(selected).toBeChecked()
  await expect(selected).toBeFocused()
  const tuesday = comparison.getByRole('listitem').filter({ hasText: 'Tue 3 Dec' })
  await expect(tuesday).toContainText(/5\s*\/\s*50/)
  feed.send()
  await expect(tuesday).toContainText(/17\s*\/\s*50/)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(selected).toBeChecked()
  await selected.press('Home')
  await expect(tuesday).toContainText(/5\s*\/\s*50/)
  await page.keyboard.press('Escape')
  await expect(comparison).toBeHidden()
  const compare = page.getByRole('button', { name: 'Compare days', exact: true })
  await expect(compare).toBeFocused()
  await compare.press('Enter')
  await expect(comparison).toBeVisible()
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect(page.getByRole('columnheader', { name: /Tuesday/ })).toBeAttached()
  await page.keyboard.press('Escape')
  await expect(compare).toBeFocused()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Tue 3 Dec' }).click()
  await expect(page.locator('[data-slot-id="4"]')).toContainText(/17\s*\/\s*50/)
  expect(feed.streams()).toBe(1)
})

test('closing an interval comparison restores focus to its own time button', async ({ page }) => {
  const feed = await openSchedule(page)
  feed.send()
  const time = page.getByRole('button', { name: 'Compare 08:00–09:00 across days' })
  await time.click()
  await expect(page.getByRole('radio', { name: '08:00–09:00' })).toBeChecked()
  await page.keyboard.press('Escape')
  await expect(time).toBeFocused()
})

test('vertical arrows stay in the same column when the last row is incomplete', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const intervals = Array.from({ length: 6 }, (_, hour) => makeSlot(hour, 2, hour))
  const feed = await openSchedule(page, intervals)
  await page.getByRole('button', { name: 'Compare days' }).click()
  const first = page.getByRole('radio', { name: '00:00–01:00' })
  const second = page.getByRole('radio', { name: '01:00–02:00' })
  const last = page.getByRole('radio', { name: '05:00–06:00' })
  await expect(first).toBeChecked()
  feed.send()
  await first.press('ArrowUp')
  await expect(last).toBeFocused()
  await last.press('ArrowDown')
  await expect(first).toBeFocused()
  await first.press('ArrowRight')
  await expect(second).toBeFocused()
  await second.press('ArrowDown')
  await expect(second).toBeFocused()
  await expect(second).toBeChecked()
})

test('dark mode persists after a reload', async ({ page }) => {
  const feed = await openSchedule(page)
  feed.send()
  const darkMode = page.getByRole('button', { name: 'Dark mode' })
  await expect(darkMode).toHaveAttribute('aria-pressed', 'false')
  await darkMode.click()
  await page.reload()
  await expect(darkMode).toHaveAttribute('aria-pressed', 'true')
})
