# Research: NASA NEO Tracker

## Decisions

### React 19 with TypeScript

- **Decision**: Use React 19 with TypeScript TSX and strict typed component props and
  application state. Use a small explicit request-state model rather than a new state
  management dependency.
- **Rationale**: React 19 is the requested stable release. React's TypeScript guidance
  supports TSX, typed props, and discriminated request-state unions. The screen has one
  primary workflow and does not justify a routing or global-state framework.
- **Alternatives considered**: JavaScript, an additional global-state library, or adopting
  React 19 Actions for all request handling. These add less type safety or unnecessary
  abstraction for the single-page workflow.
- **Sources**: [React 19 release](https://react.dev/blog/2024/12/05/react-19);
  [React TypeScript guide](https://react.dev/learn/typescript);
  [React input reference](https://react.dev/reference/react-dom/components/input).

### Vite and NASA NeoWs

- **Decision**: Use Vite's React TypeScript setup and direct requests to the user-specified
  NASA NeoWs feed with `start_date` and `end_date` equal to the selected date. Prefer
  `VITE_NASA_API_KEY` when configured and otherwise use `DEMO_KEY`. Use a 15-second
  abortable request timeout and translate network, timeout, HTTP, rate-limit, and JSON
  parse failures into typed service outcomes.
- **Rationale**: The user specified the public feed and client application architecture.
  Vite provides the development server and production build. Its documentation states
  that `VITE_*` values are included in client-side code; such a value cannot be treated
  as a secret. The public NASA demo key can be rate-limited, so the UI must retain the
  cached recovery dataset and explain fetch failures.
- **Alternatives considered**: A server-side proxy would better conceal a credential but
  introduces an unrequested backend. It is out of scope; the configured NASA key is
  therefore treated as public. Do not put unrelated secrets in a `VITE_*` variable.
- **Sources**: [Vite getting started and Node compatibility](https://vite.dev/guide/);
  [Vite environment variables and client exposure](https://vite.dev/guide/env-and-mode);
  [NASA API portal](https://api.nasa.gov/); the feed URL and key fallback are explicit
  feature inputs in [spec.md](./spec.md).

### CSS Modules

- **Decision**: Use CSS Modules for component styles and one small global stylesheet for
  document defaults and shared tokens.
- **Rationale**: Vite supports CSS imports and CSS Modules without adding a styling
  runtime. Scoped component classes reduce accidental style coupling for this small,
  modular interface.
- **Alternatives considered**: Plain global CSS is viable but less isolated; Tailwind
  adds configuration and a dependency without a utility-first requirement in the
  feature.
- **Sources**: [Vite CSS and CSS Modules features](https://vite.dev/guide/features#css-modules).

### Vitest and UI Testing

- **Decision**: Run all tests once with `npm test` mapped to `vitest run`. Use Vitest with
  the Vite config, jsdom, and React Testing Library for behavior-level component checks.
  Mock `fetch` for deterministic NASA response and error cases; isolate localStorage
  between tests.
- **Rationale**: Vitest shares Vite configuration and supports one-shot CLI execution.
  Pure service tests can exercise parsing, date validation, and cache logic without
  rendering; a small UI test layer verifies disabled submission and recovery states.
  Vite transpiles TypeScript but does not type-check it, so the production build must
  run `tsc --noEmit` separately.
- **Alternatives considered**: Browser-only manual testing misses core edge cases; a
  separate Jest/Babel setup duplicates configuration. Avoid full browser automation
  until implementation demonstrates a need.
- **Sources**: [Vitest getting started](https://vitest.dev/guide/);
  [Vite TypeScript behavior](https://vite.dev/guide/features#typescript).

### Date and Cache Semantics

- **Decision**: Treat dates as calendar strings, not timezone-dependent instants. Require
  a four-digit year, two-digit month/day, and a real Gregorian date. Store the latest
  valid response (including empty results) and separately retain the most recent
  non-empty dataset for recovery.
- **Rationale**: This preserves the user's exact input format, avoids JavaScript date
  parsing and timezone rollover surprises, and makes empty-day auto-fallback consistent
  with persistence of the latest valid response.
- **Alternatives considered**: Allowing the browser date picker to be the only validator
  fails across browser/locale differences. Replacing the sole cached dataset with an
  empty result would make the required empty-day fallback impossible.
- **Sources**: [Feature requirements and acceptance scenarios](./spec.md);
  [React input reference](https://react.dev/reference/react-dom/components/input).

## Resolved Unknowns

- No product-scope unknowns remain. One date per request, local-time timestamp display,
  and empty-result fallback behavior are defined in the feature specification.
- Node.js 22.12+ is the tooling baseline based on current Vite/Vitest compatibility
  guidance. Use a Vite release compatible with the selected Vitest release.
- The NASA key is a public client-side credential when supplied through Vite. A secret
  credential proxy is not included in this single-page plan.
