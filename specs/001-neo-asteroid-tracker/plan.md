# Implementation Plan: NASA NEO Tracker

**Branch**: `001-neo-asteroid-tracker` (feature identifier; no Git branch created) |
**Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-neo-asteroid-tracker/spec.md` and the
requested React 19, TypeScript, Vite, CSS Modules, and Vitest architecture.

## Summary

Build a single-page NASA Near-Earth Object tracker. A typed, UI-independent service
boundary validates the selected date, fetches and normalizes NASA NeoWs data, and
coordinates persistent caching. React components render the result and explicit
loading, empty, error, and cached-data states. A versioned localStorage envelope keeps
both the latest valid response and the last non-empty dataset available for fallback.
Vitest tests cover pure logic, service errors, cache behavior, and key UI interactions.

## Technical Context

**Language/Version**: TypeScript with strict checking and React 19 TSX

**Primary Dependencies**: React 19, Vite (compatible stable release), CSS Modules,
Vitest, `@testing-library/react`, and `jsdom`

**Storage**: Versioned browser `localStorage` cache; no server-side database

**Testing**: Vitest; `npm test` runs `vitest run`; UI checks use jsdom and React Testing
Library; production build includes `tsc --noEmit`

**Target Platform**: Modern evergreen browsers with `fetch`, `AbortController`, and
`localStorage`; Node.js 22.12+ for Vite/Vitest tooling

**Project Type**: Single-page web application

**Performance Goals**: Display normalized results and metadata within five seconds after
the NASA response is received; abort a request after a 15-second timeout

**Constraints**: One date per request; direct browser access to the NASA NeoWs feed;
`VITE_NASA_API_KEY` is client-visible and is not a secret; use `DEMO_KEY` only as the
requested public fallback; preserve cached data on request/parse failures and empty
responses

**Scale/Scope**: One responsive screen, five named UI components, four core services
plus a thin orchestration service, one selected date per fetch, and local recovery state

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Result |
|---|---|---|
| Strict Separation of Concerns | API access, parsing, validation, and cache behavior stay in UI-independent TypeScript services; pure logic has no rendering dependency. | PASS |
| Zero Unhandled Exceptions | Network, timeout, HTTP/rate-limit, malformed-data, and cache-storage failures map to explicit application states. | PASS |
| Offline-First Resilience | Persist the latest valid response and retain the last non-empty recovery dataset in localStorage; failures and empty results do not replace the recovery dataset. | PASS |
| Strict Input Validation | Validate exact `YYYY-MM-DD` syntax and real Gregorian dates before enabling submission. | PASS |
| Testability | Focused Vitest coverage for parsing, validation, errors, empty results, and caching runs with `npm test`. | PASS |
| Clean UI and Accessibility | Use responsive component styling, semantic form controls, keyboard operation, announced status, and non-color hazard labels. | PASS |

No constitution violations or exceptions are required.

## Project Structure

### Documentation (this feature)

```text
specs/001-neo-asteroid-tracker/
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── ui-and-nasa.md
├── quickstart.md
└── tasks.md                  # Created by /speckit-tasks
```

### Source Code (repository root)

```text
index.html
package.json
vite.config.ts
tsconfig.json
.gitignore
src/
├── App.tsx
├── main.tsx
├── vite-env.d.ts
├── types/
│   └── neo.ts
├── services/
│   ├── dateValidator.ts
│   ├── neoParser.ts
│   ├── cacheService.ts
│   ├── nasaApi.ts
│   └── neoService.ts
├── components/
│   ├── DateForm.tsx / DateForm.module.css
│   ├── MetadataBanner.tsx / MetadataBanner.module.css
│   ├── AsteroidList.tsx / AsteroidList.module.css
│   ├── AsteroidCard.tsx / AsteroidCard.module.css
│   └── StatusBanner.tsx / StatusBanner.module.css
├── styles/
│   └── global.css
└── tests/
    ├── dateValidator.test.ts
    ├── neoParser.test.ts
    ├── cacheService.test.ts
    ├── nasaApi.test.ts
    └── App.test.tsx
```

**Structure Decision**: Use one Vite React application at the repository root. Keep
network, parsing, date validation, cache persistence, and their orchestration outside
React components. Place UI tests under `src/tests/`; component styles use colocated
`.module.css` files.

## Complexity Tracking

No constitution exceptions or additional architectural layers are proposed.
