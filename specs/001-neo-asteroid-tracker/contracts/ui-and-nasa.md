# UI and NASA NeoWs Contracts

## NASA NeoWs Feed

### Request

- **Method**: `GET`
- **Endpoint**: `https://api.nasa.gov/neo/rest/v1/feed`
- **Query**:
  - `start_date`: validated selected date in `YYYY-MM-DD`
  - `end_date`: same selected date
  - `api_key`: `VITE_NASA_API_KEY` when configured, otherwise `DEMO_KEY`
- **Timeout**: Abort after 15 seconds; treat the result as a timeout, not an empty response.

The Vite-prefixed key is included in client-side output and is not secret. The app must
not log the key. A 429 response must result in a clear rate-limit status and must not
overwrite cached data.

### Response

The top-level response must contain `near_earth_objects`. The selected date's list may
be absent or empty, which means no asteroid records for that day. A non-empty list is
normalized according to [data-model.md](../data-model.md). Missing required fields,
invalid numbers, or a malformed payload produce a parse failure; do not display partial
records or update the last non-empty recovery dataset.

### Error Mapping

| Condition | Service outcome | User-visible behavior |
|---|---|---|
| Network failure | `network` | Clear connection error; offer cached recovery if available |
| Abort timeout | `timeout` | Clear timeout message; offer cached recovery if available |
| HTTP 429 | `rate-limited` | Rate-limit explanation; preserve cache |
| Other non-success HTTP status | `http` with status | Friendly fetch error; preserve cache |
| Invalid JSON or response shape | `malformed` | Data error; preserve cache |
| Valid empty result | `empty` | No-data warning; automatically display non-empty cache if available |
| Valid non-empty result | `success` | Render records and persist latest and recovery snapshots |

Raw server details and credentials must not be surfaced to the user. If localStorage
cannot be read or written, continue to display fresh results and show a clear persistence
warning; do not claim that they were saved.

## User Interface

### DateForm

- Provides a visible label for a text field whose accepted form is `YYYY-MM-DD`.
- Performs application validation independent of native picker validation.
- Associates inline validation text with the field for assistive technology.
- Keeps **Fetch Asteroids** disabled unless the date is valid and no request is pending.

### Results and Metadata

- `MetadataBanner` names **NASA NeoWs API**, shows the fetch date/time, and identifies
  cached display state with the cached dataset's requested date.
- `AsteroidList` renders one `AsteroidCard` per normalized asteroid.
- Every card shows name, diameter minimum/maximum in meters, velocity in km/h, miss
  distance in km, and a textual **Hazardous** or **Safe** badge.
- Hazard status and cached state must not be conveyed by color alone.

### Status and Accessibility

- `StatusBanner` distinguishes loading, request error, no results, and cached fallback.
- Errors and no-results warnings are exposed as announced status content; actionable
  errors use an alert role where appropriate.
- The full workflow is keyboard operable, controls have programmatic labels, focus is
  visible, and content reflows for narrow screens without horizontal page scrolling.
