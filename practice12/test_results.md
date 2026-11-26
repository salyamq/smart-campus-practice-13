# Smart Campus Room Availability Checker — Test Results

## Execution Context

| Item | Value |
|------|-------|
| Current time | 09:00 (540 minutes) |
| Existing booking | b1: 10:00–11:00 (start 600, end 660) |
| Room | Campus Study Room A101 |
| Input model | Start time (HH:MM) + duration (minutes); end = start + duration |
| Code-based implementation | `src/lib/availability.ts` — `checkAvailability(start, end, currentTime, bookings, isBlocked)` |
| Low-code implementation | Appsmith Button onClick JS expression (manual user testing) |

## Comparison Table

| Test | Inputs (start, duration, blocked) | Expected outcome | Expected code | Code-based actual | Code-based code | Low-code actual | Low-code code | Status |
|------|-----------------------------------|------------------|---------------|-------------------|-----------------|-----------------|---------------|--------|
| **T1** Free interval | 12:00, 60 min, unblocked | Available | — | Available | — | Available | — | **PASS** |
| **T2** Overlapping booking | 10:30, 60 min, unblocked | Unavailable | `OVERLAP` | Unavailable | `OVERLAP` | Unavailable | `OVERLAP` | **PASS** |
| **T3** Blocked room | 12:00, 60 min, blocked | Unavailable | `BLOCKED` | Unavailable | `BLOCKED` | Unavailable | `BLOCKED` | **PASS** |
| **T4** Zero duration | 12:00, 0 min, unblocked | Unavailable | `ORDER` | Unavailable | `ORDER` | Unavailable | `ORDER` | **PASS** |
| **T5** Duration 121 min | 12:00, 121 min, unblocked | Unavailable | `TOO_LONG` | Unavailable | `TOO_LONG` | Unavailable | `TOO_LONG` | **PASS** |
| **T6** Past start time | 08:00, 60 min, unblocked | Unavailable | `PAST` | Unavailable | `PAST` | Unavailable | `PAST` | **PASS** |
| **T7** Adjacent non-overlap | 11:00, 60 min, unblocked | Available | — | Available | — | Available | — | **PASS** |
| **T8** Booking data unchanged | 10:30, 60 min, unblocked | Unavailable (overlap) + bookings unchanged | `OVERLAP` | Unavailable + bookings unchanged | `OVERLAP` | Unavailable + bookings unchanged | `OVERLAP` | **PASS** |

## Detailed Code-Based Results

Executed via Vitest against `checkAvailability` in `src/lib/availability.ts`. No application logic was modified. A temporary test runner was created, executed, and removed after capturing results.

### T1: Free interval
- **Inputs:** start = 720 (12:00), end = 780 (13:00), currentTime = 540, blocked = false
- **Expected:** Available
- **Actual:** `{ available: true }`
- **Observed outcome:** PASS — Room is available. 12:00–13:00 is in the future, 60-minute duration, no overlap.

### T2: Overlapping booking
- **Inputs:** start = 630 (10:30), end = 690 (11:30), currentTime = 540, blocked = false
- **Expected:** Unavailable, `OVERLAP`
- **Actual:** `{ available: false, code: "OVERLAP", reason: "Overlaps with existing booking (10:00–11:00)." }`
- **Observed outcome:** PASS — 10:30–11:30 overlaps the existing 10:00–11:00 booking.

### T3: Blocked room
- **Inputs:** start = 720 (12:00), end = 780 (13:00), currentTime = 540, blocked = true
- **Expected:** Unavailable, `BLOCKED`
- **Actual:** `{ available: false, code: "BLOCKED", reason: "This room is currently blocked and cannot be booked." }`
- **Observed outcome:** PASS — Slot is otherwise valid, but the room is blocked.

### T4: Zero duration
- **Inputs:** start = 720 (12:00), end = 720 (12:00), currentTime = 540, blocked = false
- **Expected:** Unavailable, `ORDER`
- **Actual:** `{ available: false, code: "ORDER", reason: "Start time must be strictly before end time." }`
- **Observed outcome:** PASS — Start equals end (zero duration); start is not strictly before end.

### T5: Duration of 121 minutes
- **Inputs:** start = 720 (12:00), end = 841 (14:01), currentTime = 540, blocked = false
- **Expected:** Unavailable, `TOO_LONG`
- **Actual:** `{ available: false, code: "TOO_LONG", reason: "Interval cannot be longer than 120 minutes." }`
- **Observed outcome:** PASS — 121-minute interval exceeds the 120-minute maximum.

### T6: Past start time
- **Inputs:** start = 480 (08:00), end = 540 (09:00), currentTime = 540, blocked = false
- **Expected:** Unavailable, `PAST`
- **Actual:** `{ available: false, code: "PAST", reason: "Start time must be after the current time (09:00)." }`
- **Observed outcome:** PASS — Start (08:00) is before the current time (09:00).

### T7: Adjacent non-overlapping interval
- **Inputs:** start = 660 (11:00), end = 720 (12:00), currentTime = 540, blocked = false
- **Expected:** Available
- **Actual:** `{ available: true }`
- **Observed outcome:** PASS — 11:00–12:00 starts exactly when the existing booking ends (touching endpoints allowed).

### T8: Booking data unchanged
- **Inputs:** start = 630 (10:30), end = 690 (11:30), currentTime = 540, blocked = false
- **Expected:** Unavailable (`OVERLAP`); bookings array byte-for-byte unchanged after the check
- **Actual:** `{ available: false, code: "OVERLAP", reason: "Overlaps with existing booking (10:00–11:00)." }` — `UNCHANGED=true`
- **Observed outcome:** PASS — Overlap correctly detected; the bookings array was not mutated.

## Summary

| Implementation | Tests passed | Tests failed |
|----------------|--------------|--------------|
| Code-based (TypeScript / Vitest) | 8 / 8 | 0 |
| Low-code (Appsmith, manual user testing) | 8 / 8 | 0 |

Both implementations produce identical outcomes across all eight test cases and satisfy the shared acceptance criteria AC1–AC6.

## Original Test Suite

After removing the temporary runner, the original suite was re-run to confirm no side effects:

```
Test Files  1 passed (1)
     Tests  16 passed (16)
```

No application logic or booking rules were modified during this verification.
