# Data Model: NASA NEO Tracker

## Entities

### Asteroid

Normalized application record used by components and cached data.

| Field | Type | Constraints / Source |
|---|---|---|
| `id` | string | NASA object identifier; stable list key |
| `name` | string | Required, non-empty NASA display name |
| `estimatedDiameterMinMeters` | number | Finite and non-negative; NASA meters estimate |
| `estimatedDiameterMaxMeters` | number | Finite and at least the minimum; NASA meters estimate |
| `relativeVelocityKmh` | number | Finite and non-negative; selected close-approach value |
| `missDistanceKm` | number | Finite and non-negative; selected close-approach value |
| `isPotentiallyHazardous` | boolean | NASA hazard flag; shown as a text label and visual badge |

### RequestedDate

| Field | Type | Constraints |
|---|---|---|
| `value` | string | Exact `YYYY-MM-DD`; year is four digits, month/day are two digits, and the date exists in the Gregorian calendar |

The value is a calendar date, not a local-time or UTC instant. It is sent as both the
NASA feed `start_date` and `end_date`.

### CachePayload

One successfully parsed response snapshot.

| Field | Type | Constraints |
|---|---|---|
| `requestedDate` | string | Validated `YYYY-MM-DD` |
| `fetchedAt` | string | ISO 8601 timestamp captured after response receipt |
| `asteroids` | `Asteroid[]` | Empty for a valid no-results response |

### CacheEnvelope

Versioned persistent cache envelope stored under one application-owned localStorage key.

| Field | Type | Constraints |
|---|---|---|
| `schemaVersion` | number | Starts at `1`; reject unsupported versions with an explicit cache warning |
| `latestResponse` | `CachePayload` | Most recent valid response, including an empty result |
| `lastNonEmptyDataset` | `CachePayload \| null` | Latest response containing one or more valid asteroid records |

On a non-empty successful response, update both payloads. On an empty successful
response, update `latestResponse` and retain `lastNonEmptyDataset`. Network, timeout,
HTTP, malformed-response, or storage errors must not falsely report a successful save
or overwrite the last non-empty recovery dataset.

### Request State

The UI models one mutually exclusive state at a time:

- `idle`: no request or result is active.
- `invalid`: date is empty or invalid; includes an inline explanation.
- `loading`: request is in progress; prevents duplicate submission.
- `success`: current date returned asteroid records.
- `empty`: current date returned no records and no recovery dataset is being shown.
- `cached`: cached dataset is displayed; includes its requested date and fetched time.
- `error`: request failed; includes a user-friendly message and whether cached recovery
  is available.

When an empty response has a prior non-empty dataset, present the no-results warning
alongside the cached dataset; the warning and cached status are both visible.

## NASA Response Mapping and Validation

The raw response is the NASA feed object with `near_earth_objects` keyed by date. Each
asteroid's estimated diameter is read from the meters range. The selected close-approach
entry must match the requested date; velocity and miss distance string values are parsed
as finite numbers in the units supplied by NASA. Hazard status must be a boolean.

The parser is pure and returns either a valid empty result or normalized asteroid
records. A missing selected-date list is treated as no results. A malformed top-level
payload or record missing a required field is a malformed response; do not cache it or
present partial asteroid values as valid.

## State Transitions

```text
idle --valid date + submit--> loading
idle --empty/invalid date--> invalid
loading --valid non-empty response--> success + save latest and non-empty cache
loading --valid empty response + cached non-empty data--> cached + no-results warning
loading --valid empty response + no recovery data--> empty
loading --request/parse failure--> error (offer cached recovery when available)
error --load cached action--> cached
```

Failed and malformed responses preserve existing cache state. An empty response updates
the latest-response snapshot but never replaces the non-empty recovery dataset.
