import { describe, it, expect } from 'vitest';
import { checkAvailability, type Booking } from '@/lib/availability';

describe('BUG-A: Touching endpoints should be allowed (AC4)', () => {
  it('should return Available for 11:00–12:00 when existing booking is 10:00–11:00', () => {
    // Fixed deterministic data
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' }, // 10:00–11:00
    ];
    const start = 660; // 11:00
    const end = 720;   // 12:00
    const currentTime = 540; // 09:00
    const isBlocked = false;

    const result = checkAvailability(start, end, currentTime, bookings, isBlocked);

    // AC4: Touching endpoints are allowed — 11:00 touches 11:00, no overlap
    expect(result.available).toBe(true);
  });
});

describe('BUG-B: checkAvailability must not mutate the bookings array (AC5)', () => {
  it('should leave the original bookings array unchanged after checking availability', () => {
    // Intentionally unsorted order
    const bookings: Booking[] = [
      { id: 'b2', start: 780, end: 840, label: 'Afternoon Study' }, // 13:00–14:00
      { id: 'b1', start: 600, end: 660, label: 'Morning Lecture' }, // 10:00–11:00
      { id: 'b3', start: 900, end: 960, label: 'Evening Lab' },     // 15:00–16:00
    ];

    // Deep copy of original order and contents for comparison
    const originalSnapshot = bookings.map((b) => ({ ...b }));

    // Call the function with a valid interval that won't overlap
    const start = 660; // 11:00
    const end = 720;   // 12:00
    const currentTime = 540; // 09:00
    const isBlocked = false;

    checkAvailability(start, end, currentTime, bookings, isBlocked);

    // AC5: The original bookings array must remain completely unchanged
    expect(bookings).toEqual(originalSnapshot);
  });
});

describe('AC1: Bounds 00:00–24:00 (0–1440 minutes)', () => {
  it('should return Unavailable when end exceeds 1440', () => {
    const bookings: Booking[] = [];
    const result = checkAvailability(1380, 1441, 540, bookings, false);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('0–1440');
  });

  it('should return Unavailable when start is negative', () => {
    const bookings: Booking[] = [];
    const result = checkAvailability(-10, 60, 540, bookings, false);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('0–1440');
  });
});

describe('AC2: Start must be strictly before end', () => {
  it('should return Unavailable when start equals end', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' },
    ];
    const result = checkAvailability(660, 660, 540, bookings, false);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('strictly before');
  });

  it('should return Unavailable when start is after end', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' },
    ];
    const result = checkAvailability(720, 660, 540, bookings, false);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('strictly before');
  });
});

describe('AC3: Start must be after the current time', () => {
  it('should return Unavailable when start is in the past', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' },
    ];
    // current time 09:00 (540), requested start 08:30 (510) is before now
    const result = checkAvailability(510, 540, 540, bookings, false);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('after the current time');
  });

  it('should return Unavailable when start equals the current time', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' },
    ];
    const result = checkAvailability(540, 600, 540, bookings, false);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('after the current time');
  });
});

describe('AC6: Maximum interval length is 120 minutes', () => {
  it('should return Unavailable for a 121-minute interval', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' },
    ];
    // 09:00 (540) → 11:01 (661) = 121 minutes, current time 08:00 (480)
    const result = checkAvailability(540, 661, 480, bookings, false);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('120 minutes');
  });

  it('should explain how to fix a 121-minute request without changing bookings', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' },
    ];
    const originalSnapshot = bookings.map((booking) => ({ ...booking }));

    const result = checkAvailability(660, 781, 540, bookings, false);

    expect(result.available).toBe(false);
    expect(result.code).toBe('TOO_LONG');
    expect(result.reason).toBe('Requested duration is 121 minutes. Shorten the interval to 120 minutes or less.');
    expect(bookings).toEqual(originalSnapshot);
  });

  it('should return Available for exactly a 120-minute interval', () => {
    const bookings: Booking[] = [];
    // 09:00 (540) → 11:00 (660) = 120 minutes, current time 08:00 (480)
    const result = checkAvailability(540, 660, 480, bookings, false);
    expect(result.available).toBe(true);
  });
});

describe('Blocked room', () => {
  it('should return Unavailable with a blocked reason when isBlocked is true', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' },
    ];
    const result = checkAvailability(660, 720, 540, bookings, true);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('blocked');
  });
});

describe('AC4: Overlapping bookings are rejected', () => {
  it('should return Unavailable when the requested interval partially overlaps an existing booking', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' }, // 10:00–11:00
    ];
    // 10:30–11:30 overlaps 10:00–11:00
    const result = checkAvailability(630, 690, 540, bookings, false);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('Overlaps with existing booking');
    expect(result.reason).toContain('10:00–11:00');
  });

  it('should return Unavailable when the requested interval fully contains an existing booking', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' }, // 10:00–11:00
    ];
    // 09:30–11:30 contains 10:00–11:00; current time 09:00
    const result = checkAvailability(570, 690, 540, bookings, false);
    expect(result.available).toBe(false);
    expect(result.reason).toContain('Overlaps with existing booking');
  });
});

describe('AC4: Touching endpoints are allowed (additional cases)', () => {
  it('should return Available when a booking ends exactly at the requested start', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 600, end: 660, label: 'Existing Booking' }, // 10:00–11:00
    ];
    // 11:00–12:00 touches 11:00 with no overlap
    const result = checkAvailability(660, 720, 540, bookings, false);
    expect(result.available).toBe(true);
  });

  it('should return Available when a booking starts exactly at the requested end', () => {
    const bookings: Booking[] = [
      { id: 'b1', start: 660, end: 720, label: 'Existing Booking' }, // 11:00–12:00
    ];
    // 10:00–11:00 touches 11:00 with no overlap; current time 09:00
    const result = checkAvailability(600, 660, 540, bookings, false);
    expect(result.available).toBe(true);
  });
});

describe('AC5: Bookings array is not mutated (overlap case)', () => {
  it('should leave bookings unchanged even when an overlap is detected', () => {
    const bookings: Booking[] = [
      { id: 'b2', start: 780, end: 840, label: 'Afternoon Study' }, // 13:00–14:00
      { id: 'b1', start: 600, end: 660, label: 'Morning Lecture' }, // 10:00–11:00
      { id: 'b3', start: 900, end: 960, label: 'Evening Lab' },     // 15:00–16:00
    ];
    const originalSnapshot = bookings.map((b) => ({ ...b }));

    // 10:30–11:30 overlaps the 10:00–11:00 booking
    checkAvailability(630, 690, 540, bookings, false);

    expect(bookings).toEqual(originalSnapshot);
  });
});
