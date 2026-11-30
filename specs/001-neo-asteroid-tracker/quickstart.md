# Quickstart: NASA NEO Tracker

## Prerequisites

- Node.js 22.12 or newer and npm.
- A modern browser with `fetch`, `AbortController`, and persistent `localStorage`.
- Optional: a NASA API key for higher request limits. The Vite `VITE_NASA_API_KEY`
  value is bundled into client code and must be treated as public; without it, the app
  uses NASA's `DEMO_KEY`.

## Install and Run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To provide the optional NASA key, create an ignored
local `.env.local` containing:

```text
VITE_NASA_API_KEY=your-public-nasa-key
```

Restart the Vite server after changing environment values. Never commit `.env.local`.

## Automated Validation

```sh
npm test
npm run build
```

`npm test` runs `vitest run` once. The build performs TypeScript type-checking and
produces the optimized static application.

## Acceptance Scenarios

1. Enter `2024-02-29`; confirm the valid date enables **Fetch Asteroids**. Fetch a
   supported day with results and verify each record's units, hazard text, source, and
   response timestamp.
2. Try an empty value, letters, `2026-02-31`, and `2026-13-01`; verify inline errors
   and a disabled fetch button.
3. Use deterministic mocked responses to verify empty-day auto-fallback, malformed JSON,
   network failure, timeout, and HTTP 429. Confirm errors never erase the cached
   non-empty recovery dataset.
4. With a successful result saved, reload the page and restart the browser. Confirm the
   cached data, requested date, and fetch timestamp remain available.
5. In a keyboard-only pass, validate a date, submit, load cached data, and identify
   hazard states without relying on color.

Use mocked NASA responses for repeatable automated scenarios. A live request is optional
and may be rate-limited when using `DEMO_KEY`.

See [the data model](./data-model.md) for normalization and cache semantics and
[the UI/API contract](./contracts/ui-and-nasa.md) for interaction and error behavior.
