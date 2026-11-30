# NASA NEO Tracker

NASA NEO Tracker is a web application for looking up Near-Earth Objects (asteroids)
approaching Earth on a selected date. It uses NASA's official NeoWs feed and is designed
to make asteroid measurements, hazard status, and data freshness easy to understand.

## Technology

- React 19 and TypeScript for the application
- Vite for local development and production builds
- Vitest for automated unit tests

The feature architecture and requirements are documented in
[`specs/001-neo-asteroid-tracker/`](./specs/001-neo-asteroid-tracker/). This checkout
currently contains the TypeScript service layer and its unit tests. The React entry point
and Vite `dev`/`build` scripts are not present in the current `package.json` yet.

## Features

- Strict `YYYY-MM-DD` validation against real Gregorian calendar dates, including leap
  years.
- NASA NeoWs daily feed requests, with friendly handling for network, timeout, HTTP,
  rate-limit, and malformed-response errors.
- Persistent localStorage caching, retaining the most recent non-empty dataset for
  recovery when a request fails or returns no asteroids.
- Result metadata for the NASA source, fetch timestamp, and cached dataset date.
- Normalized asteroid measurements and an explicit hazardous/safe indicator.

## NASA API Key

Set the optional `VITE_NASA_API_KEY` environment variable to use a NASA API key. If it is
not set, requests use NASA's `DEMO_KEY` fallback. Vite exposes `VITE_*` values in
client-side code, so this key is public and must not be treated as a secret.

For a local Vite setup, the variable can be placed in a `.env.local` file:

```text
VITE_NASA_API_KEY=your-public-nasa-key
```

Do not commit a real key.

## Setup and Commands

Install dependencies:

```sh
npm install
```

The intended application commands are:

```sh
npm run dev
npm run build
npm test
```

`npm test` runs the Vitest unit suite. In this checkout, `npm run dev` and
`npm run build` are documented as the planned Vite workflows but are not yet configured;
only the test script is currently defined in `package.json`.

## Specification

See the [feature specification](./specs/001-neo-asteroid-tracker/spec.md), the
[technical plan](./specs/001-neo-asteroid-tracker/plan.md), and the
[quickstart acceptance scenarios](./specs/001-neo-asteroid-tracker/quickstart.md).
