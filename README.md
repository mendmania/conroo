# Time slot capacity

A read-only view of truck reservation slots at a container terminal. The schedule loads from the challenge API and updates in place as server-sent events arrive.

[Desktop screenshot](docs/desktop.png) · [Mobile screenshot](docs/mobile.png)

The screenshots use a fixed example so you can compare the same change in both layouts. The running app uses the live service.

## Run locally

Use Node.js 24 with npm and a current browser. If you use nvm, run `nvm use` in the project directory to select the version in `.nvmrc`.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually [http://localhost:5173](http://localhost:5173). The app needs internet access to reach [the challenge API](https://timeslot-stream-ha2tva3niq-ey.a.run.app). No API key or local backend is required. To use a compatible server, set `VITE_API_BASE_URL` in `.env.local` and restart Vite.

## Reading the schedule

On desktop, find a time in the first column and compare it across dates. A dash marks a missing slot. On small screens, select a day to see its intervals. With focus on a day, use the left and right arrow keys to switch days or Home and End to jump to the first and last dates. An update on another day appears in **Latest change** without switching the selected day.

Use the category buttons to highlight matching slots while keeping every time in view. Counts reflect the whole schedule on desktop and just the selected day on mobile. Choose **All** or press the active category again to clear the highlight. Choose **Latest change** to move focus to the updated slot, switch days if necessary and clear the category selection.

Each slot shows the current count, the maximum and a proportional bar. A circle, triangle or diamond repeats the category in a form that works without color. The server supplies the category independently of the count. For example, a red slot at 29 / 50 has a 58% bar. The API doesn't specify whether the current count represents reserved or available places, so the labels stay neutral.

## Exploring changes

- Select **History** to see the last 20 changes since opening the page. Wide screens show the log alongside the schedule. On a phone it opens as a sheet. Each item records the previous and new values, including category-only changes. Selecting it takes you to the slot’s current value. Reconnecting keeps the history. Reloading clears it.
- Select **Compare** or a time in the first column to compare the same interval across dates. Use the arrow keys, Home or End to change the interval. The values update live while the selected interval stays in place.
- The moon or sun in the header switches themes. The browser remembers this choice when local storage is available. The crane moves on page load. Short transitions mark new changes. The app respects reduced motion preferences.

## How updates work

1. [The API module](src/services/timeSlotsApi.ts) requests `GET /timeSlots`. [The parser](src/domain/timeSlots.ts) accepts both documented field formats in the same array and converts them into one typed slot model. Invalid records or duplicate IDs fail the initial load so the user can retry without seeing an incomplete schedule.
2. [One Vue composable](src/composables/useTimeSlots.ts) owns the slot array and opens an `EventSource` at `/sse` after a nonempty snapshot. Each valid event replaces the matching slot's count and category. Malformed events and unknown IDs are ignored. On unmount, the composable aborts the request, closes the stream and clears the highlight timer.
3. [The schedule](src/domain/schedule.ts) is computed from the slots. It sorts dates and intervals from the data, preserving gaps and identical intervals with different IDs. Vuetify provides the theme, responsive breakpoint and controls. Both layouts share [the same capacity cell](src/components/CapacityCell.vue). Switching layouts keeps the connection and the selected day.

**Last update** records receipt of the last valid event for a known slot. **Latest change** and the row and column guides persist after the 1.5-second highlight fades. An identical repeat advances only the receipt time. Times come from the browser clock because events carry no timestamp.

## Assumptions and limits

- All times are displayed in UTC. Timestamps with explicit offsets are respected. The unzoned examples in the brief are treated as UTC to match the live service's `Z` timestamps. An interval ending the next day is marked `+1`.
- The brief fixes the maximum at 50. The parser expects whole counts from 0 through 50 and treats updates as absolute values in arrival order.
- During testing, subsequent REST responses returned the initial values even after stream changes. The browser reconnects automatically while the current values stay visible. A permanently closed connection offers **Reconnect**. Fetching a fresh snapshot on each reconnect could overwrite changes already received.
- There is no documented replay or snapshot version. Events missed during startup or a disconnection cannot reliably be recovered. For stronger consistency, the API would need a snapshot tied to a resumable event sequence.

## Verify

```sh
npm run lint
npm run format:check
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

The build runs `vue-tsc` before Vite. Use `npm run typecheck` to run it independently and `npm run preview` to serve the build locally. The Vitest suite exercises parsing, grouping, updates and connection cleanup. The Playwright tests start Vite on port 4175 and supply controlled REST and SSE responses, so their results are independent of the live service.

To check the live integration, open the app, wait for **Live**, and compare a message in the browser's Network panel with **Latest change** and the corresponding cell. The displayed slot ID is available as the cell's `data-slot-id` attribute.

The wordmark comes from [CONROO](https://www.conroo.com/en). The app uses Manrope through Fontsource and Material Design Icons through Pictogrammers. The terminal illustration was generated for this app.
