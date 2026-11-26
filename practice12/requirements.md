# Smart Campus Room Availability Checker — Requirements

## User Story

**As a** student using the Smart Campus app,
**I want** to check whether a study room is available for a requested time slot,
**so that** I can plan my study sessions without double-booking or walking into an occupied room.

The system takes a requested start time, end time, the current time, the list of existing bookings, and whether the room is blocked, and returns a clear availability decision with a human-readable reason.

---

## Shared Acceptance Criteria

| ID | Criterion |
|----|-----------|
| AC1 | Start time must be in the future (strictly after the current time). |
| AC2 | Duration must be greater than zero and at most 120 minutes. |
| AC3 | Overlapping bookings are unavailable. Touching endpoints (e.g. a booking ending at 11:00 and a request starting at 11:00) are allowed. |
| AC4 | A blocked room is always unavailable. |
| AC5 | The system displays a clear decision without changing existing bookings. |
| AC6 | Invalid input receives understandable feedback. |

---

## Input Specification

The availability check accepts the following inputs:

| Field | Type | Description |
|-------|------|-------------|
| `start` | number (minutes since 00:00) | Requested booking start. Must be within 0–1440. |
| `end` | number (minutes since 00:00) | Requested booking end. Must be within 0–1440. |
| `currentTime` | number (minutes since 00:00) | The current time used for the "future" check. |
| `bookings` | `Booking[]` | Existing bookings. Each booking has `id`, `start`, `end`, `label`. |
| `isBlocked` | boolean | Whether the room is administratively blocked. |

Bounds: all time values are in the range 0–1440 inclusive (00:00–24:00).

## Output Specification

The availability check returns an object with the following fields:

| Field | Type | Description |
|-------|------|-------------|
| `available` | boolean | `true` if the room is bookable for the requested slot, `false` otherwise. |
| `reason` | string (reason code + visible message) | Present when `available` is `false`. A short, understandable explanation of why the room is unavailable. |

Reason codes embedded in the visible message:

| Reason code | Triggered by | Example visible message |
|-------------|--------------|-------------------------|
| `BOUNDS` | Start or end outside 0–1440 | "Times must be between 00:00 and 24:00 (0–1440 minutes)." |
| `ORDER` | Start not strictly before end | "Start time must be strictly before end time." |
| `PAST` | Start not after the current time | "Start time must be after the current time (09:00)." |
| `TOO_LONG` | Duration exceeds 120 minutes | "Interval cannot be longer than 120 minutes." |
| `BLOCKED` | Room is blocked | "This room is currently blocked and cannot be booked." |
| `OVERLAP` | Request overlaps an existing booking | "Overlaps with existing booking (10:00–11:00)." |

When `available` is `true`, no reason is returned and the UI shows a success message.

---

## Current Project Baseline

| Item | Value |
|------|-------|
| Project name | `vite-react-typescript-starter` |
| Version | `0.0.0` (from `package.json`) |
| Test runner | Vitest 2.1.9 |
| Test file | `src/__tests__/availability.test.ts` |
| Existing tests | 16 |
| Existing test result | 16 passed, 0 failed |

### Booking Fixtures

**Production fixture** (used by the UI in `src/components/RoomChecker.tsx`):

| ID | Start | End | Label |
|----|-------|-----|-------|
| b1 | 600 (10:00) | 660 (11:00) | Existing Booking |

Default UI state: room "Campus Study Room A101", current time 09:00, requested slot 10:30–11:30, blocked false.

**Test fixtures** (in `availability.test.ts`) use synthetic bookings as needed; they are not the production fixture.

### Existing Test Results

```
Test Files  1 passed (1)
     Tests  16 passed (16)
```

| Suite | Tests | Status |
|-------|-------|--------|
| BUG-A: Touching endpoints (AC4) | 1 | Passed |
| BUG-B: No bookings mutation (AC5) | 1 | Passed |
| AC1: Bounds 0–1440 | 2 | Passed |
| AC2: Start strictly before end | 2 | Passed |
| AC3: Start after current time | 2 | Passed |
| AC6: Max 120-minute interval | 2 | Passed |
| Blocked room | 1 | Passed |
| AC4: Overlap rejected | 2 | Passed |
| AC4: Touching endpoints allowed (extra) | 2 | Passed |
| AC5: No mutation on overlap | 1 | Passed |

---

## Test Cases

All test cases use the following shared context unless noted otherwise:

- **Current time:** 09:00 (540 minutes)
- **Existing booking:** b1, 10:00–11:00 (start 600, end 660)
- **Room:** Campus Study Room A101

### T1: Free interval

| Field | Value |
|-------|-------|
| Start | 11:00 (660) |
| End | 12:00 (720) |
| Current time | 09:00 (540) |
| Bookings | b1: 10:00–11:00 |
| isBlocked | false |
| **Expected `available`** | `true` |
| **Expected `reason`** | (none) |
| **Expected outcome** | Room is available. The 11:00–12:00 slot does not overlap the 10:00–11:00 booking and is in the future with a valid 60-minute duration. |
| **Observed outcome** | Pending |

### T2: Overlapping booking

| Field | Value |
|-------|-------|
| Start | 10:30 (630) |
| End | 11:30 (690) |
| Current time | 09:00 (540) |
| Bookings | b1: 10:00–11:00 |
| isBlocked | false |
| **Expected `available`** | `false` |
| **Expected `reason`** | `OVERLAP` — "Overlaps with existing booking (10:00–11:00)." |
| **Expected outcome** | Room is unavailable. The 10:30–11:30 slot overlaps the existing 10:00–11:00 booking. |
| **Observed outcome** | Pending |

### T3: Blocked room

| Field | Value |
|-------|-------|
| Start | 11:00 (660) |
| End | 12:00 (720) |
| Current time | 09:00 (540) |
| Bookings | b1: 10:00–11:00 |
| isBlocked | `true` |
| **Expected `available`** | `false` |
| **Expected `reason`** | `BLOCKED` — "This room is currently blocked and cannot be booked." |
| **Expected outcome** | Room is unavailable. The slot is otherwise valid, but the room is administratively blocked. |
| **Observed outcome** | Pending |

### T4: Zero duration

| Field | Value |
|-------|-------|
| Start | 11:00 (660) |
| End | 11:00 (660) |
| Current time | 09:00 (540) |
| Bookings | b1: 10:00–11:00 |
| isBlocked | false |
| **Expected `available`** | `false` |
| **Expected `reason`** | `ORDER` — "Start time must be strictly before end time." |
| **Expected outcome** | Room is unavailable. Start equals end, so duration is zero and start is not strictly before end. |
| **Observed outcome** | Pending |

### T5: Duration of 121 minutes

| Field | Value |
|-------|-------|
| Start | 09:00 (540) |
| End | 11:01 (661) |
| Current time | 08:00 (480) |
| Bookings | b1: 10:00–11:00 |
| isBlocked | false |
| **Expected `available`** | `false` |
| **Expected `reason`** | `TOO_LONG` — "Interval cannot be longer than 120 minutes." |
| **Expected outcome** | Room is unavailable. The 121-minute interval exceeds the 120-minute maximum. (Current time moved to 08:00 so the start is in the future and the duration rule is the first failing check after the past-time check passes.) |
| **Observed outcome** | Pending |

### T6: Past start time

| Field | Value |
|-------|-------|
| Start | 08:30 (510) |
| End | 09:30 (570) |
| Current time | 09:00 (540) |
| Bookings | b1: 10:00–11:00 |
| isBlocked | false |
| **Expected `available`** | `false` |
| **Expected `reason`** | `PAST` — "Start time must be after the current time (09:00)." |
| **Expected outcome** | Room is unavailable. The requested start (08:30) is before the current time (09:00). |
| **Observed outcome** | Pending |

### T7: Adjacent non-overlapping interval

| Field | Value |
|-------|-------|
| Start | 11:00 (660) |
| End | 12:00 (720) |
| Current time | 09:00 (540) |
| Bookings | b1: 10:00–11:00 |
| isBlocked | false |
| **Expected `available`** | `true` |
| **Expected `reason`** | (none) |
| **Expected outcome** | Room is available. The requested slot starts exactly when the existing booking ends (touching endpoints), which is allowed. |
| **Observed outcome** | Pending |

### T8: Booking data unchanged

| Field | Value |
|-------|-------|
| Start | 10:30 (630) |
| End | 11:30 (690) |
| Current time | 09:00 (540) |
| Bookings | b1: 10:00–11:00 (single booking; order preserved) |
| isBlocked | false |
| **Expected `available`** | `false` (overlap) |
| **Expected `reason`** | `OVERLAP` |
| **Expected outcome** | After the check, the `bookings` array must be byte-for-byte unchanged (same ids, starts, ends, labels, and order). The check is read-only. |
| **Observed outcome** | Pending |
