# CONROO time slot capacity

Compare truck reservation slots across days and follow live capacity changes at a container terminal. This read-only app uses Vue 3, TypeScript and Vuetify.

**[Open the live demo](https://conroo.mendmania.com/)** · [Desktop screenshot](docs/desktop.png) · [Mobile screenshot](docs/mobile.png)

## Run locally

Use **Node.js 24** with npm and a current browser. Both the demo and local app need internet access to reach the challenge API. No API key, environment file or local backend is required.

Clone the repository if you haven’t already.

```sh
git clone https://github.com/mendmania/conroo.git
cd conroo
```

From the project directory, install dependencies and start Vite. If you use nvm, run `nvm install` first to select the version in [`.nvmrc`](.nvmrc).

```sh
npm ci
npm run dev
```

Open the URL Vite prints, usually [http://localhost:5173](http://localhost:5173). **Live** means the update stream is connected. Press `Ctrl+C` in the terminal to stop the server.

## Try the schedule

1. Select **Green**, **Yellow** or **Red** to highlight matching slots. Select it again to clear the highlight. Counts cover all days on desktop and the selected day on mobile.
2. Select a time or **Compare** (bar chart) to compare an interval across dates. Press `Tab` to focus the interval selector, then use the arrow keys to change times. Press `Esc` to close the panel.
3. Once a count or category changes, select **Latest change** to jump to that slot. On mobile, this also switches days if needed.
4. Open **History** (clock with an arrow) to see the previous and new values for the last 20 changes. Select an entry to find the slot’s current value. Reloading clears the history.

Use the moon or sun button in the header to switch themes. The browser remembers your choice when local storage is available.

## Tests and production build

After `npm ci`, run the unit tests, lint and formatting checks, then build the app.

```sh
npm test
npm run lint
npm run format:check
npm run build
```

The build runs `vue-tsc` before Vite writes to `dist/`. Run `npm run typecheck` to check types separately or `npm run preview` to serve the finished build locally.

### Browser tests

Install Chromium once with `npx playwright install chromium`. Then run the browser tests.

```sh
npm run test:e2e
```

Playwright starts its own Vite server on port `4175` and simulates both API endpoints. Keep that port free. Both the Vitest and Playwright suites can run without the live API.

## Design decisions

- **Layout.** A desktop grid lines up each interval across dates. A dash marks a missing slot. On phones, a day selector keeps the numbers readable without horizontal table scrolling. Both layouts share [CapacityCell](src/components/CapacityCell.vue) and [TimeButton](src/components/TimeButton.vue).
- **Capacity.** The API doesn’t specify whether the count means booked or available places, so the label is **Current / maximum**. The bar shows the count as a percentage of 50. The server sets the category independently, so a red slot at `29 / 50` has a 58% bar. Each category also has a distinct shape (green circle, yellow triangle, red diamond).
- **Time.** The [schedule](src/domain/schedule.ts) groups slots by UTC date and interval. It respects explicit offsets and treats timestamps without a zone as UTC to match the live service. A `+1` marks an interval ending the next day.
- **Vue components.** [App.vue](src/App.vue) keeps the selected day and category across layout changes. Composables manage [panels](src/composables/useSchedulePanels.ts) and [keyboard focus](src/composables/useScheduleFocus.ts). Vue template refs let the app restore focus even if a resize replaces a button. Vuetify supplies breakpoints, controls and themes.

## How live updates work

1. The [API client](src/services/timeSlotsApi.ts) fetches the schedule with [`GET /timeSlots`](https://timeslot-stream-ha2tva3niq-ey.a.run.app/timeSlots). The [parser](src/domain/timeSlots.ts) converts both documented field formats into one TypeScript model. It rejects invalid records and duplicate IDs to avoid displaying a partial schedule.
2. Once slots load, [useTimeSlots](src/composables/useTimeSlots.ts) opens one `EventSource` connection to `/sse` for server-sent events. It updates each reactive slot by ID, so Vue can refresh the affected views without regrouping the schedule. It ignores malformed events and unknown IDs.
3. **Last update** shows when the browser received the last valid event for a known slot. Repeated values advance the timestamp without changing **Latest change** or **History**.

### Connection issues

If the initial request fails, select **Try again**. If the stream drops, the browser reconnects automatically while the last values stay visible. Select **Reconnect** if the browser stops retrying.

During testing, a fresh request sometimes returned older values. Reconnecting therefore keeps the current schedule. The API has no documented way to replay missed events.

To use another compatible API, set `VITE_API_BASE_URL` in a `.env.local` file in the project root and restart Vite. The app appends `/timeSlots` and `/sse` to that URL.

## Credits

The wordmark comes from [CONROO](https://www.conroo.com/en). The app uses Manrope through Fontsource and Material Design Icons through Pictogrammers. The terminal illustration was generated for this app.
