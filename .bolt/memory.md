# Project memory

## Product intent & audience

- Smart Campus Room Availability Checker: tool to determine if a campus room can be booked for a given time interval.
- Primary users: students/staff who need to find available rooms and avoid conflicts.
- Core output: availability boolean + reason code + human-readable message; existing bookings must never be mutated by a check.

## Brand personality & voice

- Aims for polished, production-grade quality (per global instructions in `.bolt/prompt`); documentation should be precise and professional.

## Visual design & UX direction

- Stack: Vite + React (JSX) + Tailwind CSS + Lucide React icons; `@/` path alias maps to `src/`.
- No additional UI/icon packages unless explicitly requested.
- No design implementation yet this turn; requirements document only.

## Decisions, constraints & rationale

- Project version baseline: 0.0.0; existing test suite 16/16 passing.
- Booking fixture in use: single booking 10:00–11:00; current time reference 09:00.
- Shared acceptance criteria (AC1–AC6): future start; duration > 0 and ≤ 120 min; overlapping bookings unavailable; blocked rooms unavailable; clear decision without mutating bookings; invalid input gets understandable feedback.
- Reason-code style expected: machine-readable code + visible message paired with availability boolean.
- Eight canonical test cases T1–T8 cover free interval, overlap, blocked room, zero duration, 121-min duration, past start, adjacent non-overlap, and booking-data-unchanged.
- `practice12/` is a practice/exercise subproject; requirements doc created only — no application code or booking logic modified.
- Observed outcomes intentionally left "Pending" in docs until tests are executed.

## Open questions & assumptions

- Exact booking data model and reason-code enum not yet captured from source; inferred from requirements only.
- Whether `practice12` is part of a numbered series of practice modules is unknown.
- No UI/UX implementation context yet; design direction to be inferred from future build requests.