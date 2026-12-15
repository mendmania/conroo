import { expect, test, type Page } from '@playwright/test'

const headers = { 'Access-Control-Allow-Origin': '*' }
const slots = Array.from({ length: 4 }, (_, index) => {
  const day = 2 + Math.floor(index / 2)
  const hour = 8 + (index % 2)
  return {
    id: index + 1,
    startTime: new Date(Date.UTC(2024, 11, day, hour)).toISOString(),
    endTime: new Date(Date.UTC(2024, 11, day, hour + 1)).toISOString(),
    capacity: { current: 5, maximum: 50 },
    category: 'green',
  }
})

async function openSchedule(page: Page) {
  let release: () => void
  const ready = new Promise<void>((resolve) => {
    release = resolve
  })
  let streams = 0
  await page.route('**/timeSlots', (route) => route.fulfill({ headers, json: slots }))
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
  await page.getByRole('button', { name: 'Tue 3 Dec' }).click()
  await expect(page.locator('[data-slot-id="4"]')).toContainText(/17\s*\/\s*50/)
  expect(feed.streams()).toBe(1)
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
