import { expect, test, type Page } from '@playwright/test'

const headers = { 'Access-Control-Allow-Origin': '*' }
const snapshot = [
  {
    id: 42,
    startTime: '2024-12-04T08:15:00',
    endTime: '2024-12-04T08:45:00',
    category: 'yellow',
    capacity: { current: 18, maximum: 50 },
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

async function openSchedule(page: Page) {
  const update = { id: 42, currentCapacity: 29, category: 'red' }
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
  await expect(wednesday).toContainText(/18\s*\/\s*50/)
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
  await expect(slot).toContainText(/18\s*\/\s*50/)
  sendUpdate()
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
