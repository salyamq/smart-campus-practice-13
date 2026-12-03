# Smart Campus Room Availability Checker

AI-Driven Software Engineering — Practice 13. A React and TypeScript application for checking whether a fictional campus room is available during a requested time interval. It does not create or modify bookings.

## Setup

Requirements: Node.js 20+ and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite in your browser. No backend or credentials are required.

## Verification

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Vitest tests are located in `src/__tests__/availability.test.ts`. To preview the production build, run `npm run preview` after building.

## Acceptance criteria

- AC1: Start time must be in the future.
- AC2: Duration must be greater than zero and at most 120 minutes.
- AC3: Overlapping bookings are unavailable; adjacent intervals are allowed.
- AC4: A blocked room is unavailable.
- AC5: The result is clear and existing bookings remain unchanged.
- AC6: Invalid inputs produce understandable feedback.

## Project structure

- `src/components/RoomChecker.tsx` — user interface.
- `src/lib/availability.ts` — interval validation and availability checks.
- `src/lib/time.ts` — time utilities.
- `src/__tests__/availability.test.ts` — automated tests.
- `practice12/` — documentation from the previous practice.

## Practice 13 baseline

Original Bolt import: `e9ca3b12407a4cc414d27ed041dea0c628c448db`.

The baseline setup adds this documentation without changing application behavior. Test results and review evidence will be recorded separately when checks are executed.
