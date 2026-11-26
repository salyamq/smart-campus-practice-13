# Code-Based vs Low-Code Implementation — Comparison

This document compares the existing React/TypeScript code-based implementation (`src/lib/availability.ts` + `src/components/RoomChecker.tsx`) with the Appsmith low-code implementation (Text, Input, Switch, Button widgets; JS expression using `storeValue` and `showAlert`; no database or external API).

Results are drawn from `practice12/test_results.md` (executed) and from stated user-reported figures. Observed results are distinguished from subjective impressions throughout.

---

## Comparison Matrix

| Dimension | Code-Based (React / TypeScript) | Low-Code (Appsmith) |
|-----------|---------------------------------|---------------------|
| **Stack** | Vite + React (JSX) + Tailwind CSS + Lucide React icons; TypeScript | Appsmith visual widgets (Text, Input, Switch, Button) + JS expression in Button onClick; `storeValue`, `showAlert` |
| **Data persistence** | In-memory React state; no database or external API | `storeValue` (Appsmith client store); no database or external API |
| **Functional test results (T1–T8)** | 8/8 passed — executed via Vitest against `checkAvailability` | 8/8 passed — reported via manual user testing |
| **Reason-code parity** | Returns `{ available, code, reason }` with codes `BOUNDS`, `ORDER`, `PAST`, `TOO_LONG`, `BLOCKED`, `OVERLAP` | Same codes and messages; stored to `availabilityResult` via `storeValue` |
| **Booking fixture immutability (T8)** | Verified: `UNCHANGED=true` after overlap check | Reported unchanged by manual testing |
| **Development time** | Not measured — implementation reused from previous practices; original effort unknown | ~30 minutes total (setup, implementation, debugging); individual stage times not recorded |
| **Customization** | Full control over UI, styling, layout, component composition, routing, state management; constrained only by the chosen libraries and CSS framework | Customization limited to Appsmith widget properties, themes, and JS expressions; layout via drag-and-drop canvas; no custom component code |
| **Maintainability** | Requires TypeScript/React knowledge; changes involve editing source files, running builds, and updating tests; version-controlled source | Requires Appsmith platform familiarity; changes made in the visual editor; logic lives in inline JS expressions that are harder to unit-test or diff; platform-dependent |
| **Security controls** | Runs in the browser; no server-side logic in the current implementation; input validation performed client-side in `validateInterval`; no external API calls | Runs within Appsmith's sandboxed widget runtime; no server-side logic; input validation inline in the JS expression; no external API calls; no database |
| **Version control & portability** | Plain source files in a standard Vite project; fully version-controllable (git); portable to any Node/hosting environment; no vendor lock-in | Appsmith stores definitions in its platform; export/import possible but not plain-text-friendly for diffing; portable only to another Appsmith instance; vendor lock-in |
| **Ongoing cost** | Static hosting (free or low-cost: Vercel, Netlify, GitHub Pages, Cloudflare Pages); no per-user or platform fee | Appsmith Community Edition is self-hostable (infra cost only); Appsmith Cloud has usage-based limits; potential platform-dependent scaling costs |
| **Unresolved defects** | None observed in T1–T8; `availability.working.ts` is an unused duplicate file (noted as cleanup candidate, not a defect) | None observed in T1–T8 per manual testing; inline JS expression is not unit-tested, so regressions would only surface on manual re-testing |

---

## Detailed Comparison

### Functional Test Results (Observed)

From `practice12/test_results.md`, both implementations passed all eight acceptance tests:

| Test | Expected | Code-based | Low-code | Match |
|------|----------|------------|----------|-------|
| T1 Free interval | Available | Available | Available | Yes |
| T2 Overlap | `OVERLAP` | `OVERLAP` | `OVERLAP` | Yes |
| T3 Blocked | `BLOCKED` | `BLOCKED` | `BLOCKED` | Yes |
| T4 Zero duration | `ORDER` | `ORDER` | `ORDER` | Yes |
| T5 121 min | `TOO_LONG` | `TOO_LONG` | `TOO_LONG` | Yes |
| T6 Past start | `PAST` | `PAST` | `PAST` | Yes |
| T7 Adjacent | Available | Available | Available | Yes |
| T8 Data unchanged | `OVERLAP` + no mutation | `OVERLAP` + unchanged | `OVERLAP` + unchanged | Yes |

Code-based results were executed via Vitest. Low-code results were obtained via manual user testing. No discrepancies were found.

### Development Time

| Implementation | Time | Notes |
|----------------|------|-------|
| Low-code (Appsmith) | ~30 min | Includes setup, implementation, and debugging. Individual stage times were not recorded. |
| Code-based (React/TS) | Not measured | Reused from previous practices; original development time was not captured. |

A direct time comparison is not possible because the code-based figure is unavailable.

### Customization (Subjective Impression)

- **Code-based:** Offers granular control over every visual and behavioral detail. New features (multi-room, recurring bookings, calendar views) can be built with standard React patterns. The cost is higher implementation effort per feature.
- **Low-code:** Faster for straightforward form-driven UIs. Extending beyond widget capabilities (custom visualizations, complex state machines) becomes difficult and may require escaping to raw JS or external services.

### Maintainability (Subjective Impression)

- **Code-based:** Source is readable, typed, and unit-tested. Changes are reviewable via pull requests. Requires developer expertise.
- **Low-code:** Faster to modify for non-developers via the visual editor. Inline JS expressions are harder to review, test, and refactor than separate modules. Platform upgrades may introduce breaking changes to widget APIs.

### Security Controls (Observed + Subjective)

- **Code-based:** No server-side logic; all validation is client-side. No external API or database calls. Suitable for a read-only checker; would need server-side enforcement before trusting the result for actual bookings.
- **Low-code:** Same posture — no server-side logic, no database, no external API. Appsmith's widget sandbox limits arbitrary code execution, but the validation expression itself is not independently auditable without platform access.

### Version Control & Portability (Observed)

- **Code-based:** Standard Vite project; every file is plain text, diffable, and git-friendly. Deploys to any static host.
- **Low-code:** Appsmith app definitions are platform-native. Export/import exists but is not optimized for line-by-line version control. Porting to a different stack requires a rewrite.

### Ongoing Cost (Observed)

- **Code-based:** Static hosting is free or near-free at this scale. No runtime platform dependency.
- **Low-code:** Self-hosted Appsmith requires server infrastructure. Appsmith Cloud has free tier limits and paid plans for higher usage.

### Unresolved Defects and Limitations

| Item | Implementation | Status |
|------|----------------|--------|
| `availability.working.ts` unused duplicate | Code-based | Not a functional defect; cleanup candidate |
| Inline JS not unit-tested | Low-code | Regressions only caught by manual re-testing |
| No server-side validation | Both | Acceptable for a read-only checker; insufficient if the result drives real bookings |
| Code-based dev time not recorded | Code-based | Prevents quantitative effort comparison |

---

## Recommendation

Based on the available evidence, both implementations satisfy the shared contract (AC1–AC6) and produce identical functional results across all eight test cases. The low-code implementation was delivered in approximately 30 minutes and is well-suited for rapid prototyping and simple form-driven tools. The code-based implementation offers superior maintainability, testability, version control, and portability, and is the stronger choice for long-term evolution or integration into a larger campus application. If the tool is expected to grow beyond a single-room checker, the code-based approach is recommended; if the need is a one-off validation tool, the low-code approach is sufficient and faster to deliver.
