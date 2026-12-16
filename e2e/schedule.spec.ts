import { expect, test, type Page } from '@playwright/test'

const headers = { 'Access-Control-Allow-Origin': '*' }
const snapshot = [
  {
    id: 42,
    startTime: '2024-12-04T08:15:00',
    endTime: '2024-12-04T08:45:00',
    category: 'yellow',
    capacity: { current: 20, maximum: 50 },
  },
  {
    id: 7,
    start_time: '2024-12-02T09:30:00Z',
    end_time: '2024-12-02T10:00:00Z',
    category: 'green',
    capacity: { current_capacity: 5, max_capacity: 50 },
  },
]

test.beforeEach(async ({ page }) => {
  await page.route('**/timeSlots', (route) => route.fulfill({ headers, json: snapshot }))
})

async function openSchedule(page: Page, currentCapacity = 29) {
  const update = { id: 42, currentCapacity, category: 'red' }
  let release: () => void
  const ready = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/sse', async (route) => {
    await ready
    await route.fulfill({
      headers,
      contentType: 'text/event-stream',
      body: 'retry: 60000\ndata: ' + JSON.stringify(update) + '\n\n',
    })
  })
  await page.goto('/')
  return () => release()
}

function legendButton(page: Page, name: string) {
  return page.locator('[aria-label="Capacity legend"]').getByRole('button', { name, exact: true })
}

test('category counts update live and focusing a category keeps the week visible', async ({
  page,
}) => {
  const sendUpdate = await openSchedule(page)
  const all = legendButton(page, 'All slots 2')
  const green = legendButton(page, 'Green 1')
  const monday = page.locator('[data-slot-id="7"]')
  const wednesday = page.locator('[data-slot-id="42"]')
  await expect(all).toHaveAttribute('aria-pressed', 'true')
  await expect(legendButton(page, 'Yellow 1')).toBeVisible()
  await expect(legendButton(page, 'Red 0')).toBeVisible()

  await green.click()
  await expect(green).toHaveAttribute('aria-pressed', 'true')
  await expect(monday).not.toContainClass('subdued')
  await expect(wednesday).toBeVisible()
  await expect(wednesday).toContainClass('subdued')
  await green.click()
  await expect(all).toHaveAttribute('aria-pressed', 'true')
  await expect(wednesday).not.toContainClass('subdued')

  sendUpdate()
  await expect(legendButton(page, 'Yellow 0')).toBeVisible()
  await legendButton(page, 'Red 1').click()
  await expect(monday).toContainClass('subdued')
  await expect(wednesday).not.toContainClass('subdued')
  await all.click()
  await expect(monday).not.toContainClass('subdued')
})

test('a category-only update recolors the icon while Green is selected', async ({ page }) => {
  const sendUpdate = await openSchedule(page, 20)
  const green = legendButton(page, 'Green 1')
  const slot = page.locator('[data-slot-id="42"]')
  const icon = slot.locator('.v-icon')
  const legendColor = (name: string) =>
    legendButton(page, name)
      .locator('.v-icon')
      .evaluate((el) => getComputedStyle(el).color)

  await green.click()
  await expect(green).toHaveAttribute('aria-pressed', 'true')
  await expect(slot).toContainText(/20\s*\/\s*50/)
  const yellow = await legendColor('Yellow 1')
  await expect(icon).toHaveCSS('color', yellow)
  await expect(icon).toHaveCSS('filter', 'none')
  await expect(legendButton(page, 'Red 0')).toBeVisible()

  sendUpdate()
  await expect(legendButton(page, 'Yellow 0')).toBeVisible()
  const red = await legendColor('Red 1')
  expect(red).not.toBe(yellow)
  await expect(icon).toHaveCSS('color', red)
  await expect(icon).toHaveCSS('filter', 'none')
  await expect(icon).toBeVisible()
  await expect(slot).toContainText(/20\s*\/\s*50/)
  await expect(green).toHaveAttribute('aria-pressed', 'true')
})

test('viewing the latest change on mobile switches days and resets category focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const sendUpdate = await openSchedule(page)
  const all = legendButton(page, 'All slots 1')
  const green = legendButton(page, 'Green 1')
  await expect(all).toHaveAttribute('aria-pressed', 'true')
  await green.click()
  sendUpdate()
  const viewChange = page
    .locator('section[aria-label="Latest change"]')
    .getByRole('button', { name: /^View latest change/ })
  await expect(viewChange).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mon 2 Dec' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(green).toHaveAttribute('aria-pressed', 'true')
  await expect(legendButton(page, 'Red 0')).toBeVisible()

  await viewChange.click()
  await expect(page.getByRole('button', { name: 'Wed 4 Dec' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(all).toHaveAttribute('aria-pressed', 'true')
  await expect(legendButton(page, 'Green 0')).toBeVisible()
  await expect(legendButton(page, 'Red 1')).toBeVisible()
  await expect(page.locator('[data-slot-id="42"]')).toBeInViewport()
})

test('displays both slot formats and applies a live change only to the matching slot', async ({
  page,
}) => {
  const sendUpdate = await openSchedule(page)
  const table = page.getByRole('table')
  const wednesday = table
    .getByRole('row')
    .filter({ hasText: '08:15–08:45' })
    .locator('[data-slot-id="42"]')
  const monday = table
    .getByRole('row')
    .filter({ hasText: '09:30–10:00' })
    .locator('[data-slot-id="7"]')
  await expect(wednesday).toContainText(/20\s*\/\s*50/)
  await expect(wednesday).toHaveAttribute('data-category', 'yellow')
  await expect(monday).toContainText(/5\s*\/\s*50/)

  sendUpdate()
  await expect(wednesday).toContainText(/29\s*\/\s*50/)
  await expect(wednesday).toHaveAttribute('data-category', 'red')
  await expect(monday).toContainText(/5\s*\/\s*50/)
  await expect(monday).toHaveAttribute('data-category', 'green')
  await expect(page.locator('section[aria-label="Latest change"]')).toContainText('Wed 4 Dec')
})

test('recovers from a failed initial request when the user retries', async ({ page }) => {
  await page.route('**/timeSlots', (route) => route.fulfill({ headers, status: 503 }), { times: 1 })
  const sendUpdate = await openSchedule(page)
  const retry = page.getByRole('button', { name: 'Try again' })
  await retry.click()
  await expect(retry).toHaveCount(0)
  const slot = page.getByRole('table').locator('[data-slot-id="42"]')
  await expect(slot).toContainText(/20\s*\/\s*50/)
  sendUpdate()
  await expect(slot).toContainText(/29\s*\/\s*50/)
})

test('refreshes an empty schedule and keeps slots visible while disconnected', async ({ page }) => {
  await page.route('**/timeSlots', (route) => route.fulfill({ headers, json: [] }), { times: 1 })
  const sendUpdate = await openSchedule(page)
  await expect(page.getByRole('heading', { name: 'No time slots' })).toBeVisible()

  await page.route('**/sse', (route) => route.fulfill({ headers, status: 204 }), { times: 1 })
  await page.getByRole('button', { name: 'Refresh' }).click()
  const offline = page.getByRole('alert')
  await expect(offline).toContainText('Live updates stopped')
  const slot = page.locator('[data-slot-id="42"]')
  await expect(slot).toContainText(/20\s*\/\s*50/)

  await offline.getByRole('button', { name: 'Reconnect' }).click()
  sendUpdate()
  await expect(offline).toBeHidden()
  await expect(slot).toContainText(/29\s*\/\s*50/)
})

test('mobile keeps the selected day while an update arrives for another day', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname
    if (path === '/timeSlots' || path === '/sse') requests.push(path)
  })
  await page.setViewportSize({ width: 390, height: 844 })
  const sendUpdate = await openSchedule(page)
  const monday = page.getByRole('button', { name: 'Mon 2 Dec' })
  const wednesday = page.getByRole('button', { name: 'Wed 4 Dec' })
  const mondaySlot = page.locator('[data-slot-id="7"]')
  const wednesdaySlot = page.locator('[data-slot-id="42"]')
  await expect(monday).toHaveAttribute('aria-pressed', 'true')
  await expect(mondaySlot).toBeVisible()
  await expect(wednesdaySlot).toHaveCount(0)

  sendUpdate()
  await expect(page.locator('section[aria-label="Latest change"]')).toContainText('Wed 4 Dec')
  await expect(monday).toHaveAttribute('aria-pressed', 'true')
  await expect(wednesdaySlot).toHaveCount(0)
  await wednesday.click()
  await expect(wednesday).toHaveAttribute('aria-pressed', 'true')
  await expect(mondaySlot).toHaveCount(0)
  await expect(wednesdaySlot).toContainText(/29\s*\/\s*50/)
  await expect(wednesdaySlot).toHaveAttribute('data-category', 'red')

  await page.setViewportSize({ width: 1024, height: 768 })
  await expect(mondaySlot).toBeVisible()
  await expect(wednesdaySlot).toBeVisible()
  await page.setViewportSize({ width: 768, height: 1024 })
  await expect(wednesday).toHaveAttribute('aria-pressed', 'true')
  await expect(mondaySlot).toHaveCount(0)
  await expect(wednesdaySlot).toContainText(/29\s*\/\s*50/)
  expect(requests).toEqual(['/timeSlots', '/sse'])
})

test('a full week fits on a laptop and a narrow phone keeps all five days in reach', async ({
  page,
}) => {
  const week = Array.from({ length: 50 }, (_, index) => {
    const day = 2 + Math.floor(index / 10)
    const hour = 8 + (index % 10)
    return {
      id: index + 1,
      startTime: new Date(Date.UTC(2024, 11, day, hour)).toISOString(),
      endTime: new Date(Date.UTC(2024, 11, day, hour + 1)).toISOString(),
      category: 'yellow',
      capacity: { current: 18, maximum: 50 },
    }
  })
  await page.route('**/timeSlots', (route) => route.fulfill({ headers, json: week }))
  await page.setViewportSize({ width: 1280, height: 720 })
  const sendUpdate = await openSchedule(page)
  await expect(page.locator('[data-slot-id]')).toHaveCount(50)
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('thead').getByText('Current / maximum')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('[data-slot-id="50"]')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('[aria-label="Capacity legend"]')).toBeInViewport({ ratio: 1 })

  await page.setViewportSize({ width: 320, height: 730 })
  const days = page.getByRole('group', { name: 'Schedule day' })
  await expect(days.getByRole('button')).toHaveCount(5)
  expect(await days.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await days.getByRole('button', { name: 'Fri 6 Dec' }).click()
  sendUpdate()
  await expect(page.locator('[data-slot-id="42"]')).toContainText(/29\s*\/\s*50/)
  await expect(page.locator('section[aria-label="Latest change"]')).toContainText('Fri 6 Dec')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)

  await page.keyboard.press('ArrowRight')
  const monday = days.getByRole('button', { name: 'Mon 2 Dec' })
  await expect(monday).toBeFocused()
  await expect(monday).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('End')
  await expect(days.getByRole('button', { name: 'Fri 6 Dec' })).toBeFocused()
  await expect(page.locator('[data-slot-id="42"]')).toContainText(/29\s*\/\s*50/)
})

test('the latest change reveals an offscreen day on mobile and desktop', async ({ page }) => {
  const slots = Array.from({ length: 8 }, (_, i) => ({
    id: 35 + i,
    startTime: new Date(Date.UTC(2024, 11, 2 + i, 8)).toISOString(),
    endTime: new Date(Date.UTC(2024, 11, 2 + i, 9)).toISOString(),
    category: 'green',
    capacity: { current: 6, maximum: 50 },
  }))
  await page.route('**/timeSlots', (route) => route.fulfill({ headers, json: slots }))
  await page.setViewportSize({ width: 320, height: 680 })
  const sendUpdate = await openSchedule(page)
  const last = page.getByRole('button', { name: 'Mon 9 Dec' })
  const showChange = page.getByRole('button', { name: 'View latest change' })
  const slot = page.locator('[data-slot-id="42"]')
  await expect(last).toBeAttached()
  await expect(last).not.toBeInViewport()
  sendUpdate()
  await showChange.click()
  await expect(last).toHaveAttribute('aria-pressed', 'true')
  await expect(last).toBeInViewport({ ratio: 1 })
  await expect(slot).toBeFocused()

  await page.setViewportSize({ width: 768, height: 680 })
  const days = page.getByRole('group', { name: 'Schedule day' })
  await expect.poll(() => days.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await page.setViewportSize({ width: 320, height: 680 })
  await expect(last).toBeInViewport({ ratio: 1 })
  await expect(slot).toBeFocused()

  await page.setViewportSize({ width: 1024, height: 680 })
  await expect(page.getByRole('columnheader', { name: /9 Dec/ })).toBeAttached()
  await expect(slot).not.toBeInViewport()
  await showChange.click()
  await expect(slot).toBeFocused()
  await expect(slot).toBeInViewport({ ratio: 1 })
})
