<!--
Sync Impact Report
Version change: unratified scaffold -> 1.0.0 (initial adoption)
Modified principles:
- Principle slot 1 -> I. Strict Separation of Concerns
- Principle slot 2 -> II. Zero Unhandled Exceptions
- Principle slot 3 -> III. Offline-First Resilience
- Principle slot 4 -> IV. Strict Input Validation
- Principle slot 5 -> V. Testability
Added principle: VI. Clean UI and Accessibility
Added sections: Application Constraints; Quality Gates
Removed sections: none
Follow-up TODOs: confirm the original ratification date
-->

# NASA NEO Tracker Constitution

## Core Principles

### I. Strict Separation of Concerns
API fetching, JSON response parsing, date validation, and local caching MUST reside in
UI-independent TypeScript modules. Parsing and validation logic MUST be pure, and network
and storage side effects MUST be isolated at module boundaries. These modules MUST be
unit-testable without rendering application components. This keeps business logic
deterministic and independently verifiable.

### II. Zero Unhandled Exceptions
Network failures, timeouts, HTTP errors including NASA 429 rate limits, and malformed JSON
MUST be caught and translated into clear, user-friendly UI states. Failure handling MUST
not produce an unhandled exception or present a failed request as successful.

### III. Offline-First Resilience
The most recent successful API response MUST be persisted locally in `localStorage` and
remain available across full application restarts. A failed request MUST NOT replace a
previously cached successful response.

### IV. Strict Input Validation
Date input MUST be programmatically validated, regardless of native date-picker behavior.
Validation MUST require the exact `YYYY-MM-DD` format and verify that the value is a real
calendar date; impossible dates such as `2026-02-31` MUST be rejected.

### V. Testability
Automated unit tests MUST cover core business logic, including parsing, date validation,
empty results, error handling, and caching. The complete unit-test suite MUST be runnable
with the single command `npm test`.

### VI. Clean UI and Accessibility
The interface MUST be responsive and minimal, with a clear visual hierarchy that makes
potentially hazardous asteroids easy to identify. Core content and status MUST remain
understandable without color alone, and interactive controls MUST be keyboard-accessible
and programmatically labeled.

## Application Constraints

- NASA API responses MUST be treated as external input and parsed before use or caching.
- Cached data represents the last successful response; errors and empty results MUST be
  presented distinctly from successful data.

## Quality Gates

- Changes to parsing, validation, error/empty handling, or caching MUST include focused
  unit tests for the affected behavior.
- Changes to visible content or interactions MUST preserve the accessibility requirements
  in this constitution.
- The `npm test` command MUST pass before a change is considered ready for review.

## Governance

This constitution defines the non-negotiable engineering requirements for the NASA NEO
Tracker. Every change MUST be reviewed for compliance with its principles and quality
gates. A proposed exception or amendment MUST document its rationale and affected
requirements, receive project-owner approval, and update this constitution before the
exception is implemented. Amendments MUST update the version and amendment date using
semantic versioning: MAJOR for backward-incompatible governance changes, MINOR for new
principles or materially expanded requirements, and PATCH for non-semantic clarifications.
Reviewers MUST request changes when a submission violates a requirement; unresolved
violations MUST block acceptance.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): confirm original adoption date | **Last Amended**: 2026-11-30
