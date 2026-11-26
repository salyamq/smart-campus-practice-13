import { useState, useMemo } from 'react';
import {
  Clock,
  DoorClosed,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  CalendarClock,
  Info,
} from 'lucide-react';
import { minutesToTime, timeToMinutes, formatDuration } from '@/lib/time';
import { checkAvailability, type Booking } from '@/lib/availability';

const ROOM_NAME = 'Campus Study Room A101';

const INITIAL_BOOKINGS: Booking[] = [
  { id: 'b1', start: 600, end: 660, label: 'Existing Booking' }, // 10:00–11:00
];

const DEFAULT_CURRENT_TIME = 540; // 09:00

export default function RoomChecker() {
  const [startTime, setStartTime] = useState('10:30');
  const [endTime, setEndTime] = useState('11:30');
  const [currentTimeStr, setCurrentTimeStr] = useState('09:00');
  const [isBlocked, setIsBlocked] = useState(false);
  const [bookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [hasChecked, setHasChecked] = useState(false);

  const currentTime = timeToMinutes(currentTimeStr);
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);

  const result = useMemo(
    () => checkAvailability(startMin, endMin, currentTime, bookings, isBlocked),
    [startMin, endMin, currentTime, bookings, isBlocked]
  );

  const bookedLabel = bookings
    .map((b) => `${minutesToTime(b.start)}–${minutesToTime(b.end)}`)
    .join(', ');

  const duration = endMin - startMin;

  const handleCheck = () => setHasChecked(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-200">
            <DoorClosed className="h-8 w-8 text-white" strokeWidth={2} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 sm:text-4xl">
            Room Availability Checker
          </h1>
          <p className="mt-2 text-base text-slate-500">
            Check if {ROOM_NAME} is free for your preferred time slot.
          </p>
        </div>

        {/* Room Info Card */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">{ROOM_NAME}</h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="h-4 w-4 text-blue-500" />
                  Booked: {bookedLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" />
                  Now: {currentTimeStr}
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsBlocked((b) => !b)}
              className={`group inline-flex items-center gap-2 rounded-lg border-2 px-4 py-2 text-sm font-semibold transition-all cursor-pointer active:scale-95 ${
                isBlocked
                  ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100 hover:border-red-400 shadow-sm shadow-red-100'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-400 shadow-sm shadow-emerald-100'
              }`}
              aria-pressed={isBlocked}
              title="Click to toggle blocked status"
            >
              {isBlocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              {isBlocked ? 'Blocked' : 'Unblocked'}
              <span className="hidden text-xs font-normal opacity-60 sm:inline">
                · click to {isBlocked ? 'unblock' : 'block'}
              </span>
            </button>
          </div>
        </div>

        {/* Input Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-wide text-slate-400">
            Check Availability
          </h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <TimeInput
              label="Current Time"
              value={currentTimeStr}
              onChange={(v) => {
                setCurrentTimeStr(v);
                setHasChecked(false);
              }}
              icon={<Clock className="h-4 w-4" />}
            />
            <TimeInput
              label="Start Time"
              value={startTime}
              onChange={(v) => {
                setStartTime(v);
                setHasChecked(false);
              }}
              icon={<CalendarClock className="h-4 w-4" />}
            />
            <TimeInput
              label="End Time"
              value={endTime}
              onChange={(v) => {
                setEndTime(v);
                setHasChecked(false);
              }}
              icon={<CalendarClock className="h-4 w-4" />}
            />
          </div>

          {/* Duration hint */}
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
            <Info className="h-4 w-4" />
            Duration: {duration > 0 ? formatDuration(duration) : '—'}
            {duration > 120 && (
              <span className="text-amber-600 font-medium">(max 120 min exceeded)</span>
            )}
          </div>

          {/* Check Button */}
          <button
            onClick={handleCheck}
            className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 text-base font-semibold text-white shadow-md shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-lg active:scale-[0.98]"
          >
            Check Availability
          </button>
        </div>

        {/* Result Card */}
        {hasChecked && (
          <div
            className={`mt-6 rounded-2xl border p-5 shadow-sm transition-all ${
              result.available
                ? 'border-emerald-200 bg-emerald-50'
                : 'border-red-200 bg-red-50'
            }`}
          >
            <div className="flex items-start gap-3">
              {result.available ? (
                <CheckCircle2 className="h-7 w-7 flex-shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="h-7 w-7 flex-shrink-0 text-red-600" />
              )}
              <div>
                <p
                  className={`text-lg font-bold ${
                    result.available ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {result.available ? 'Available' : 'Unavailable'}
                </p>
                <p className="mt-0.5 text-sm text-slate-600">
                  {result.available
                    ? `${ROOM_NAME} is free from ${startTime} to ${endTime}. No existing bookings overlap.`
                    : result.reason}
                </p>
                {!result.available && result.code && (
                  <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                    Code: {result.code}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Legend / Tips */}
        <div className="mt-6 rounded-xl bg-slate-100/70 p-4 text-xs text-slate-500">
          <p className="mb-1.5 font-semibold uppercase tracking-wide text-slate-400">
            Validation Rules
          </p>
          <ul className="space-y-1">
            <li>• Times must be between 00:00 and 24:00 (0–1440 minutes).</li>
            <li>• Start must be strictly before end, and after the current time.</li>
            <li>• Maximum interval length is 120 minutes.</li>
            <li>• Blocked rooms are always unavailable.</li>
            <li>• Touching bookings (e.g. 11:00–12:00 after 10:00–11:00) are allowed.</li>
            <li>• No existing booking data is modified — this is a read-only check.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

interface TimeInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ReactNode;
}

function TimeInput({ label, value, onChange, icon }: TimeInputProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-600">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </span>
        <input
          type="time"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-800 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
      </div>
    </div>
  );
}
