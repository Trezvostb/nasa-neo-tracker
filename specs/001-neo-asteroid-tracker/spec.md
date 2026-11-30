# Feature Specification: NASA NEO Tracker

**Feature Branch**: `001-neo-asteroid-tracker` (spec identifier; no branch created)

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Specify a GUI web application called NASA NEO Tracker that monitors Near-Earth Objects (asteroids) passing close to Earth on a user-selected date. It uses NASA's official free NeoWs data source, displays asteroid details and hazard status, validates the selected date, and provides persistent cached-data recovery for network failures and dates with no results."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Asteroids for a Selected Date (Priority: P1)

A user enters a valid calendar date and fetches that day's Near-Earth Objects to review
their estimated size, relative speed, distance from Earth, and potential hazard status.

**Why this priority**: Retrieving and understanding asteroid information for a chosen date
is the primary value of the application.

**Independent Test**: Select a valid date for which NASA returns asteroid records, fetch
them, and verify that each returned object and the response metadata are presented.

**Acceptance Scenarios**:

1. **Given** a valid date and a successful response containing asteroids, **When** the user
   selects "Fetch Asteroids", **Then** the application displays the returned asteroids
   with name, estimated diameter range in meters, relative velocity in km/h, miss distance
   in km, and a clearly labeled hazardous or safe indicator.
2. **Given** asteroid results are displayed, **When** the user reviews the metadata banner,
   **Then** it identifies NASA NeoWs as the source and shows when the response was fetched.
3. **Given** the user changes the selected date, **When** they fetch again, **Then** the
   displayed results correspond to the newly requested date.

---

### User Story 2 - Enter a Valid Date (Priority: P1)

A user can tell whether their date is valid before fetching data and is prevented from
submitting an empty, incorrectly formatted, or impossible date.

**Why this priority**: Valid input is necessary to make a meaningful request and to avoid
confusing or misleading results.

**Independent Test**: Try an empty value, letters, a wrongly formatted date, `2026-02-31`,
and `2026-13-01`; verify inline errors and that fetching remains unavailable. Then enter
a real date in `YYYY-MM-DD` format and verify fetching becomes available.

**Acceptance Scenarios**:

1. **Given** the date field is empty or contains an invalid date, **When** the user views
   the form, **Then** an inline validation message explains the problem and "Fetch Asteroids"
   remains disabled.
2. **Given** the user enters a real date in `YYYY-MM-DD` format, **When** the value is
   validated, **Then** the inline error clears and "Fetch Asteroids" becomes enabled.
3. **Given** the input resembles a date but is not a real calendar date, **When** it is
   validated, **Then** it is rejected regardless of native date-picker behavior.

---

### User Story 3 - Recover from Missing or Unavailable Data (Priority: P1)

A user receives an understandable explanation when the service is unavailable or has no
results for the chosen day, and can continue using the most recently cached asteroid data.

**Why this priority**: Clear recovery and persistent data preserve usefulness during
service outages and for dates without asteroid records.

**Independent Test**: Save a successful result, reload the application, then simulate a
network failure and a separate empty-day response. Verify the respective error or warning,
cached-data recovery behavior, and displayed cached date.

**Acceptance Scenarios**:

1. **Given** a network failure, timeout, HTTP error, rate limit, or malformed response,
   **When** the user fetches a date, **Then** the application remains usable, shows a
   clear error, and does not discard the prior cached dataset.
2. **Given** a fetch fails and a cached dataset exists, **When** the error is displayed,
   **Then** the user is offered an action to load that dataset and its requested date.
3. **Given** the service returns no asteroids for the selected date and a cached dataset
   exists, **When** the empty response is received, **Then** the application automatically
   displays the cached dataset and explicitly warns that no data was found for the
   requested date.
4. **Given** the service returns no asteroids and no cached dataset exists, **When** the
   response is received, **Then** the application displays a clear empty state without
   showing fabricated or stale results.
5. **Given** a successful dataset has been cached, **When** the user reloads the page or
   restarts the browser, **Then** the same dataset, requested date, and fetch timestamp
   remain available as cached data.

---

### Edge Cases

- A real calendar date may be unsupported by the NASA service; show the service error
  without treating it as an empty successful result.
- NASA may return a rate-limit response; explain that data could not be fetched and offer
  cached-data recovery when available.
- A response may be malformed or lack required asteroid fields; do not display partial or
  misleading asteroid records as valid results.
- If cached data is present but belongs to a different requested date, label it as cached
  and show its own requested date so it cannot be confused with the selected date.
- If a valid response contains no asteroid records, show an explicit no-results warning
  even when cached data is automatically displayed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST let users enter a requested date in exact `YYYY-MM-DD`
  format.
- **FR-002**: The application MUST programmatically reject empty values, letters, other
  formats, and impossible calendar dates, and MUST show an inline validation error.
- **FR-003**: The "Fetch Asteroids" control MUST remain disabled while the date is empty
  or invalid and MUST be enabled when the date is valid.
- **FR-004**: The application MUST retrieve the selected day's asteroid data from the
  official NASA NeoWs service. It MUST use an optional `VITE_NASA_API_KEY` when configured
  and fall back to NASA's `DEMO_KEY` when it is not.
- **FR-005**: For every displayed asteroid, the application MUST show its name, estimated
  diameter minimum and maximum in meters, relative velocity in km/h, and miss distance
  in km.
- **FR-006**: The application MUST clearly identify each displayed asteroid as
  "Hazardous" or "Safe" based on NASA's potential-hazard indicator.
- **FR-007**: The results metadata banner MUST identify the source as "NASA NeoWs API"
  and show the response fetch date and time.
- **FR-008**: The application MUST persist the most recent valid response, including an
  empty result, its requested date, and its fetch timestamp in `localStorage`, and retain
  it across page reloads and browser restarts. It MUST also retain the most recent
  successful non-empty dataset for recovery. A failed or malformed request MUST NOT
  replace either record, and an empty response MUST NOT replace the non-empty recovery
  dataset.
- **FR-009**: When a request fails because of network unavailability, timeout, HTTP error
  (including rate limiting), or malformed data, the application MUST remain usable and
  show a clear, user-friendly error state.
- **FR-010**: When a request fails and cached data exists, the application MUST offer the
  user an action to load the cached dataset and identify its requested date.
- **FR-011**: When a valid response contains no asteroid records, the application MUST
  explicitly warn that the requested date has no data and automatically display the last
  successfully cached dataset when one exists. If none exists, it MUST show an empty state.
- **FR-012**: Whenever cached results are displayed, the application MUST identify them as
  cached and show the date associated with that dataset.
- **FR-013**: The interface MUST be responsive, use a clear visual hierarchy for
  potentially hazardous asteroids, and remain understandable without color alone.
- **FR-014**: Date entry, fetching, cached-data recovery, and status messages MUST be
  accessible using keyboard navigation and programmatic labels or announcements.

### Key Entities *(include if feature involves data)*

- **Asteroid record**: A Near-Earth Object with a name, estimated diameter range,
  relative velocity, miss distance, and potential-hazard status.
- **Requested date**: The calendar date for which the user asks NASA NeoWs for asteroid
  data.
- **Cached response**: The most recent valid response, including its requested date and
  fetch timestamp; it may contain no asteroid records.
- **Cached dataset**: The most recent successful non-empty asteroid result set, together
  with its requested date and fetch timestamp, retained for later recovery.
- **Fetch status**: The user-visible outcome of a request, distinguishing successful
  results, no results, cached results, and errors.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In acceptance tests with valid dates and non-empty NASA responses, 100% of
  returned asteroid records display all five required details: name, diameter range,
  velocity, miss distance, and hazard label.
- **SC-002**: In acceptance tests covering empty input, letters, incorrect formats,
  `2026-02-31`, and `2026-13-01`, 100% are rejected with an inline error and a disabled
  fetch control.
- **SC-003**: In acceptance tests for network failure, timeout, HTTP error, rate limit,
  and malformed data, the application remains usable and displays a clear error in every
  case.
- **SC-004**: With a cached dataset available, every empty-day test automatically displays
  that dataset with its cached date and a warning about the requested date; every failed
  request offers the user a cached-data recovery action.
- **SC-005**: The most recent valid response and the most recent non-empty recovery
  dataset, each with its requested date and fetch timestamp, remain available after page
  reload and browser restart in all persistence acceptance tests.
- **SC-006**: For a valid response, results and response metadata appear within five
  seconds after the response is received.
- **SC-007**: In keyboard and assistive-technology checks, users can complete date entry,
  fetching, and cached-data recovery, and can identify every asteroid's hazard status
  without relying on color.

## Assumptions

- The feature covers one user-selected calendar date per fetch; date ranges and asteroid
  alerts are outside this scope.
- The NASA service may reject dates it does not support; such responses use the error
  behavior rather than being presented as empty data.
- "Cached date" means the requested date associated with the cached dataset. The response
  fetch timestamp is shown separately.
- Cached fallback data means the most recent successful response containing asteroid
  records. A no-results response is shown as empty and does not replace that recovery
  dataset.
- Response timestamps are displayed in the user's local time.
- The user's browser supports persistent local storage; if it is unavailable, the
  application must still present fetched results and explain that they could not be saved.
