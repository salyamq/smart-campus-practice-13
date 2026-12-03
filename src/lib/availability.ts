export interface Booking {
  id: string;
  start: number;
  end: number;
  label: string;
}

export type ReasonCode =
  | 'BOUNDS'
  | 'ORDER'
  | 'PAST'
  | 'TOO_LONG'
  | 'BLOCKED'
  | 'OVERLAP';

export interface ValidationResult {
  ok: boolean;
  code?: ReasonCode;
  reason?: string;
}

export interface AvailabilityResult {
  available: boolean;
  code?: ReasonCode;
  reason?: string;
}

export function validateInterval(
  start: number,
  end: number,
  currentTime: number
): ValidationResult {
  if (isNaN(start) || isNaN(end)) {
    return { ok: false, code: 'BOUNDS', reason: 'Start and end times are required.' };
  }
  if (start < 0 || end > 1440) {
    return { ok: false, code: 'BOUNDS', reason: 'Times must be between 00:00 and 24:00 (0–1440 minutes).' };
  }
  if (start >= end) {
    return { ok: false, code: 'ORDER', reason: 'Start time must be strictly before end time.' };
  }
  if (start <= currentTime) {
    return { ok: false, code: 'PAST', reason: `Start time must be after the current time (${minutesToTimeShort(currentTime)}).` };
  }
  if (end - start > 120) {
    return { ok: false, code: 'TOO_LONG', reason: `Requested duration is ${end - start} minutes. Shorten the interval to 120 minutes or less.` };
  }
  return { ok: true };
}

export function checkAvailability(
  start: number,
  end: number,
  currentTime: number,
  bookings: Booking[],
  isBlocked: boolean
): AvailabilityResult {
  const validation = validateInterval(start, end, currentTime);
  if (!validation.ok) {
    return { available: false, code: validation.code, reason: validation.reason };
  }

  if (isBlocked) {
    return { available: false, code: 'BLOCKED', reason: 'This room is currently blocked and cannot be booked.' };
  }

  // AC3: Reject overlapping bookings. Touching endpoints are allowed.
  const conflict = bookings.some((b) => start < b.end && end > b.start);
  if (conflict) {
    const b = bookings.find((b) => start < b.end && end > b.start)!;
    return {
      available: false,
      code: 'OVERLAP',
      reason: `Overlaps with existing booking (${minutesToTimeShort(b.start)}–${minutesToTimeShort(b.end)}).`,
    };
  }

  return { available: true };
}

function minutesToTimeShort(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
