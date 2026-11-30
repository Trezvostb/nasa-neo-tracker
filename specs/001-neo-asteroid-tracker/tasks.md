# Tasks: NASA NEO Tracker

**Input**: Design documents in `specs/001-neo-asteroid-tracker/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/ui-and-nasa.md`, and `quickstart.md`

**Tests**: Tests are required by the specification and constitution. Add focused Vitest tests before their implementations, verify they fail for the expected reason, then rerun them after implementation.

**Organization**: Tasks are grouped by the three independently testable user stories in `spec.md`. All three are P1.

## Format

Every task follows `- [ ] T### [P?] [Story?] Description with file path`.

- **[P]**: The task can be performed in parallel with other marked tasks because it uses separate files and has no dependency on their incomplete work.
- **[US1] / [US2] / [US3]**: The user story the task implements. Setup, foundational, and polish tasks do not carry a story label.

## Phase 1: Setup

**Purpose**: Initialize the single-project React, TypeScript, Vite, and Vitest toolchain.

- [ ] T001 [P] Create `package.json` with React 19, `react-dom`, `@types/react`, `@types/react-dom`, TypeScript, Vite, `@vitejs/plugin-react`, Vitest, jsdom, `@testing-library/react`, and `dev`, `test` (`vitest run`), and type-checking production `build` scripts.
- [ ] T002 [P] Create `vite.config.ts`, `tsconfig.json`, and `index.html` for the React TypeScript entry, strict type checking, and Vitest jsdom environment using `src/tests/setup.ts`.
- [ ] T003 [P] Create `.gitignore` entries for `node_modules/`, `dist/`, and `.env.local`, and declare the optional client-side `VITE_NASA_API_KEY` type in `src/vite-env.d.ts`.
- [ ] T004 Install manifest dependencies and generate `package-lock.json`; verify the package scripts are registered with `npm run`.

---

## Phase 2: Foundational

**Purpose**: Establish shared domain types, the application entry shell, and test setup before story work begins.

- [ ] T005 [P] Define raw NASA response, `Asteroid`, `RequestedDate`, `CachePayload`, `CacheEnvelope`, and `RequestState` types in `src/types/neo.ts`; use these field-specific definitions: [Asteroid.id](data-model.md#asteroid), [Asteroid.name](data-model.md#asteroid), [Asteroid.estimatedDiameterMinMeters](data-model.md#asteroid), [Asteroid.estimatedDiameterMaxMeters](data-model.md#asteroid), [Asteroid.relativeVelocityKmh](data-model.md#asteroid), [Asteroid.missDistanceKm](data-model.md#asteroid), and [Asteroid.isPotentiallyHazardous](data-model.md#asteroid); [RequestedDate.value](data-model.md#requesteddate); [CachePayload.requestedDate](data-model.md#cachepayload), [CachePayload.fetchedAt](data-model.md#cachepayload), and [CachePayload.asteroids](data-model.md#cachepayload); [CacheEnvelope.schemaVersion](data-model.md#cacheenvelope), [CacheEnvelope.latestResponse](data-model.md#cacheenvelope), and [CacheEnvelope.lastNonEmptyDataset](data-model.md#cacheenvelope); and [RequestState.idle](data-model.md#request-state), [RequestState.invalid](data-model.md#request-state), [RequestState.loading](data-model.md#request-state), [RequestState.success](data-model.md#request-state), [RequestState.empty](data-model.md#request-state), [RequestState.cached](data-model.md#request-state), and [RequestState.error](data-model.md#request-state).
- [ ] T006 [P] Create `src/styles/global.css` with document defaults, shared layout tokens, visible keyboard focus, and responsive baseline styles.
- [ ] T007 Create the accessible application shell and typed root state container in `src/App.tsx`.
- [ ] T008 Mount `App` from `src/main.tsx` and load `src/styles/global.css`.
- [ ] T009 [P] Create `src/tests/setup.ts` to clean up rendered React trees and restore mocks after each Vitest test.

**Checkpoint**: Shared types and app/test scaffolding compile before story implementation begins.

---

## Phase 3: User Story 1 - View Asteroids for a Selected Date (Priority: P1) - Core slice

**Goal**: Fetch a successful daily NASA response and display every normalized asteroid with its measurements, hazard label, source, and fetch timestamp.

**Independent Test**: With a mocked valid date and non-empty NASA response, submit the date and verify every result card's name, diameter range, velocity, miss distance, hazard label, source, and timestamp.

### Tests for User Story 1

- [ ] T010 [P] [US1] Add parser tests in `src/tests/neoParser.test.ts` for normalized valid records, selected-date approach mapping, empty results, missing required fields, and malformed top-level data; use the canonical field rules in `data-model.md#asteroid`.
- [ ] T011 [P] [US1] Add fetch-client tests in `src/tests/nasaApi.test.ts` for the daily request parameters, configured-key and `DEMO_KEY` selection, successful JSON, malformed JSON, non-success HTTP responses, 429, network failure, and timeout.
- [ ] T012 [P] [US1] Add success-flow rendering tests in `src/tests/App.test.tsx` using a mocked service response; verify all visible asteroid fields and the NASA source/fetch-time metadata.

### Implementation for User Story 1

- [ ] T013 [P] [US1] Implement pure NASA response normalization and malformed/empty result handling in `src/services/neoParser.ts`; map [Asteroid.id](data-model.md#asteroid), [Asteroid.name](data-model.md#asteroid), [Asteroid.estimatedDiameterMinMeters](data-model.md#asteroid), [Asteroid.estimatedDiameterMaxMeters](data-model.md#asteroid), [Asteroid.relativeVelocityKmh](data-model.md#asteroid), [Asteroid.missDistanceKm](data-model.md#asteroid), and [Asteroid.isPotentiallyHazardous](data-model.md#asteroid) exactly as defined.
- [ ] T014 [P] [US1] Implement the NASA feed request in `src/services/nasaApi.ts` with equal selected-date `start_date`/`end_date`, the optional `VITE_NASA_API_KEY` and `DEMO_KEY` fallback, a 15-second abort timeout, typed HTTP/rate-limit/network outcomes, and no credential logging, following `contracts/ui-and-nasa.md`.
- [ ] T015 [P] [US1] Implement `AsteroidCard` and `src/components/AsteroidCard.module.css` to render each normalized `Asteroid` field as specified in [data-model.md#asteroid](data-model.md#asteroid), including a textual hazard badge.
- [ ] T016 [P] [US1] Implement `MetadataBanner` and `src/components/MetadataBanner.module.css` in `src/components/MetadataBanner.tsx` to show NASA NeoWs as the source and the response fetch timestamp.
- [ ] T017 [US1] Implement `AsteroidList` and `src/components/AsteroidList.module.css` in `src/components/AsteroidList.tsx`, rendering one `AsteroidCard` per valid record.
- [ ] T018 [P] [US1] Implement the labeled date-entry and submit form in `src/components/DateForm.tsx` and `src/components/DateForm.module.css`; expose controlled date, submit, and loading props for the application shell.
- [ ] T019 [P] [US1] Implement `StatusBanner` and `src/components/StatusBanner.module.css` in `src/components/StatusBanner.tsx` for loading and initial fetch status without relying on color alone.
- [ ] T020 [US1] Implement the fetch-and-parse orchestration in `src/services/neoService.ts` and connect `DateForm`, `AsteroidList`, `MetadataBanner`, and `StatusBanner` through `src/App.tsx`; render success and no-results states without placing data logic in components.

**Checkpoint**: A successful mocked daily response renders independently of cache recovery; parser and API tests pass.

---

## Phase 4: User Story 2 - Enter a Valid Date (Priority: P1)

**Goal**: Reject empty, malformed, and impossible dates inline and keep fetching disabled until the input is a real `YYYY-MM-DD` calendar date.

**Independent Test**: Verify `2024-02-29` is accepted, while empty input, letters, a wrong format, `2026-02-31`, and `2026-13-01` show inline errors and leave the button disabled.

### Tests for User Story 2

- [ ] T021 [P] [US2] Add pure date-validation tests in `src/tests/dateValidator.test.ts` for valid dates, leap-year `2024-02-29`, empty input, letters, wrong formats, `2026-02-31`, and `2026-13-01`, using the canonical `RequestedDate.value` definition in [data-model.md#requesteddate](data-model.md#requesteddate).
- [ ] T022 [P] [US2] Extend `src/tests/App.test.tsx` with UI cases proving inline errors appear and Fetch Asteroids is disabled for empty/invalid input and enabled for a valid date.

### Implementation for User Story 2

- [ ] T023 [US2] Implement the pure Gregorian calendar validator in `src/services/dateValidator.ts`; enforce the canonical format and real-date rules for `RequestedDate.value` in [data-model.md#requesteddate](data-model.md#requesteddate), including leap years.
- [ ] T024 [US2] Connect `src/services/dateValidator.ts` to `src/components/DateForm.tsx` and `src/App.tsx`; associate inline error text with the field, disable submission for invalid values, and preserve keyboard and assistive-technology labels.

**Checkpoint**: The date validator and integrated form tests pass independently of NASA network access.

---

## Phase 5: User Story 3 - Recover from Missing or Unavailable Data (Priority: P1)

**Goal**: Persist valid responses, preserve the last non-empty recovery dataset, and provide explicit user-friendly offline, empty-day, cached, and storage-error behavior.

**Independent Test**: Seed a non-empty cache, then simulate an empty response, network error, timeout, malformed JSON, HTTP error, and 429. Verify automatic fallback for the empty response, an explicit recovery action for failures, persistence across reload, and no cache loss.

### Tests for User Story 3

- [ ] T025 [P] [US3] Add localStorage and fallback tests in `src/tests/cacheService.test.ts`; verify [CachePayload.requestedDate](data-model.md#cachepayload), [CachePayload.fetchedAt](data-model.md#cachepayload), [CachePayload.asteroids](data-model.md#cachepayload), [CacheEnvelope.schemaVersion](data-model.md#cacheenvelope), [CacheEnvelope.latestResponse](data-model.md#cacheenvelope), and [CacheEnvelope.lastNonEmptyDataset](data-model.md#cacheenvelope), including empty-response preservation, reload, clear, malformed cache, and storage failures.
- [ ] T026 [P] [US3] Extend `src/tests/App.test.tsx` with network, timeout, malformed-JSON, HTTP, and 429 recovery actions; empty-day automatic fallback; cached date labeling; no-cache empty state; and persisted cache scenarios.

### Implementation for User Story 3

- [ ] T027 [US3] Implement versioned localStorage save/load/clear behavior in `src/services/cacheService.ts`; persist [CachePayload.requestedDate](data-model.md#cachepayload), [CachePayload.fetchedAt](data-model.md#cachepayload), and [CachePayload.asteroids](data-model.md#cachepayload), and enforce [CacheEnvelope.schemaVersion](data-model.md#cacheenvelope), [CacheEnvelope.latestResponse](data-model.md#cacheenvelope), and [CacheEnvelope.lastNonEmptyDataset](data-model.md#cacheenvelope), surfacing malformed or unavailable storage.
- [ ] T028 [US3] Extend `src/services/neoService.ts` to persist each valid response, retain the last non-empty dataset when a response is empty, and preserve both cache entries on network, timeout, HTTP, rate-limit, or parse failure.
- [ ] T029 [US3] Update `src/App.tsx`, `src/components/StatusBanner.tsx`, and `src/components/MetadataBanner.tsx` to offer cached-data recovery after request errors, automatically display the last non-empty dataset after an empty response, identify cached results with their requested date, and warn when persistence fails.

**Checkpoint**: Cached response and recovery behavior survives reload, while API and storage failures remain visible and do not erase fallback data.

---

## Phase 6: Polish and Cross-Cutting Validation

**Purpose**: Verify the complete feature against its responsive, accessibility, build, and quickstart requirements.

- [ ] T030 Review responsive behavior, visible focus, semantic labels, non-color hazard indication, and announced statuses in `src/styles/global.css`, `src/components/DateForm.module.css`, `src/components/MetadataBanner.module.css`, `src/components/AsteroidList.module.css`, `src/components/AsteroidCard.module.css`, and `src/components/StatusBanner.module.css`.
- [ ] T031 Run `npm test` and `npm run build`; resolve failures in `src/tests/`, `src/`, `vite.config.ts`, or `tsconfig.json`.
- [ ] T032 Execute the acceptance scenarios in `specs/001-neo-asteroid-tracker/quickstart.md` and update that file if the final scripts or validation steps differ.

---

## Dependencies and Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001-T003 can start in parallel; T004 follows the package manifest.
- **Foundational (Phase 2)**: Starts after Setup. T005, T006, and T009 can run in parallel; the app mount depends on the shell and global stylesheet.
- **User Story 1 (Phase 3)**: Starts after Foundation. Its tests are written and observed failing before service/component implementation.
- **User Story 2 (Phase 4)**: Follows User Story 1 because it strengthens the shared `DateForm` and `App` created there. The pure validator remains independently testable.
- **User Story 3 (Phase 5)**: Follows User Stories 1 and 2 because it coordinates the established API flow, validated form, shared types, and result UI.
- **Polish (Phase 6)**: Follows all three stories and verifies the complete acceptance surface.

### User Story Dependencies

- **US1 (P1)**: Depends only on Setup and Foundation.
- **US2 (P1)**: Depends on US1's `DateForm` and `App` integration; its pure date-validation tests are independently runnable.
- **US3 (P1)**: Depends on US1's fetch/result flow and US2's validated submission so recovery is exercised through the real user journey.

### Parallel Opportunities

- Setup manifest/config/environment tasks T001-T003 can proceed together; T004 must follow T001.
- Foundation types, global CSS, and test setup T005/T006/T009 use separate files.
- US1 parser/API/UI tests T010-T012 can be authored in parallel. After they fail as expected, parser/API and independent component tasks can proceed in parallel; AsteroidList follows AsteroidCard, and App integration follows the service and component work.
- US2 validator and App tests T021-T022 can be authored in parallel; form integration follows the validator.
- US3 cache tests and recovery UI tests T025-T026 can be authored in parallel; cache implementation precedes service orchestration and UI recovery integration.

## Parallel Execution Examples

### User Story 1

```text
In parallel, write and run the failing tests:
T010 src/tests/neoParser.test.ts
T011 src/tests/nasaApi.test.ts
T012 src/tests/App.test.tsx

Afterward, parallelize independent implementation files:
T013 src/services/neoParser.ts
T014 src/services/nasaApi.ts
T015 src/components/AsteroidCard.tsx and src/components/AsteroidCard.module.css
T016 src/components/MetadataBanner.tsx and src/components/MetadataBanner.module.css
```

### User Story 2

```text
In parallel, write and run:
T021 src/tests/dateValidator.test.ts
T022 src/tests/App.test.tsx
Then implement T023 src/services/dateValidator.ts before T024 form integration.
```

### User Story 3

```text
In parallel, write and run:
T025 src/tests/cacheService.test.ts
T026 src/tests/App.test.tsx
Then implement T027 cacheService.ts, T028 neoService.ts, and T029 App/status integration in order.
```

## Implementation Strategy

### MVP

The smallest constitution-compliant MVP includes **US1, US2, and US3**. US1 is the
earliest demonstrable product slice, but it is not release-ready alone: strict date
validation and persistent offline/error recovery are non-negotiable project principles.

### Incremental Delivery

1. Complete Setup and Foundation.
2. Deliver US1 and verify successful daily fetch and result presentation.
3. Deliver US2 and verify exact date/calendar validation and disabled submission.
4. Deliver US3 and verify empty-day, offline, rate-limit, cache, and persistence behavior.
5. Complete accessibility/responsive review and run the quickstart validation.

### Notes

- Every task is a Markdown checkbox with a sequential ID and a concrete file path.
- `[P]` is used only for tasks that can work on separate files without waiting on one another.
- Story tasks carry their `[US#]` label; Setup, Foundational, and Polish tasks do not.
- Run the relevant tests before and after each story implementation; the full one-command suite is `npm test`.
