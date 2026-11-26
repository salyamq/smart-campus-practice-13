# Security Review — Code-Based vs Low-Code Implementation

This review compares the security posture of the existing React/TypeScript code-based application (`src/`) and the Appsmith low-code implementation. Both applications use fictional booking data and do not require a database, external API, authentication, or personal data.

The code-based implementation was inspected directly from source. For Appsmith, known implementation details (the JS expression, widget types, `storeValue`/`showAlert` usage) are distinguished from unverified platform-level security settings that could not be inspected from source.

---

## Comparison Matrix

| Dimension | Code-Based (React / TypeScript) | Low-Code (Appsmith) |
|-----------|---------------------------------|---------------------|
| **Input validation** | Client-side in `validateInterval`; guards NaN, bounds (0–1440), order, past time, max duration | Client-side in inline JS expression; same validation chain and reason codes |
| **SQL injection** | Not applicable — no database, no SQL | Not applicable — no database, no SQL |
| **XSS risk** | Low — React auto-escapes all interpolated values; no `dangerouslySetInnerHTML` | Low (known) — `showAlert` renders text; unverified whether any widget renders HTML |
| **Output handling** | Result strings rendered as text nodes; no HTML construction | `showAlert` message is a plain string; `storeValue` stores a structured object |
| **Permissions / public sharing** | No auth; static client-side app; sharing controlled by hosting config | Unverified — Appsmith RBAC and public-share toggles are platform settings not inspectable from the expression |
| **Secrets / connector access** | No secrets, no env vars, no connectors in app code | No secrets or connectors in the expression; unverified whether the Appsmith workspace has unused connectors configured |
| **Dependency / platform updates (SCA)** | Owner-controlled via `package.json` / `npm audit` | Platform-controlled; Appsmith version updates managed by workspace admin or hosting operator |
| **Manual runtime checks (DAST)** | Can be run locally and probed with standard browser tools | Manual checks possible via the Appsmith preview mode; deeper DAST requires platform access |
| **Remaining risks** | Client-side-only validation; unused duplicate file | Inline logic not unit-tested; platform settings unverified |

---

## Detailed Findings

### 1. Input Validation

**Code-based (observed from source):**
- `src/lib/time.ts` → `timeToMinutes` splits on `:` and maps to `Number`. Malformed input (empty string, non-numeric, missing colon) produces `NaN` or garbage values.
- `src/lib/availability.ts` → `validateInterval` guards `isNaN(start) || isNaN(end)` first, then bounds (`start < 0 || end > 1440`), then order (`start >= end`), then past time (`start <= currentTime`), then max duration (`end - start > 120`).
- The UI uses `<input type="time">` which constrains format at the browser level, but `timeToMinutes` itself does not re-validate the string format — it relies on the downstream NaN check.
- All validation is client-side. There is no server to enforce it.

**Low-code (known from expression):**
- The inline JS expression parses `Input1.text` via `String(t).split(':')` and `Number(...)`, then checks `isNaN` before proceeding. Bounds, order, past-time, and max-duration checks mirror the code-based chain.
- Validation is client-side only; no server-side enforcement.

**Assessment:** Both implementations validate input before use. Neither has a server, so validation is advisory only — acceptable for a read-only checker with fictional data, but insufficient if the result ever drives real bookings.

### 2. SQL Injection and XSS Risks

**SQL injection:** Not applicable to either implementation. Neither uses a database, ORM, or SQL. No injection surface exists.

**XSS (observed from code-based source):**
- `RoomChecker.tsx` renders all dynamic values as React text nodes: `{result.reason}`, `{startTime}`, `{endTime}`, `{bookedLabel}`, `{result.code}`. React auto-escapes string interpolation.
- No use of `dangerouslySetInnerHTML` anywhere in the codebase.
- `result.reason` is constructed from hardcoded strings and `minutesToTimeShort` output (numeric formatting) — no user-controlled substring is injected into the reason string.
- Booking labels are hardcoded constants, not user input.
- **Finding:** No XSS vulnerability identified in the inspected source.

**XSS (Appsmith, known + unverified):**
- The `showAlert` call passes a plain string built from hardcoded text and numeric formatting — no user input is concatenated as HTML.
- It is unverified whether any Appsmith Text widget in the app is configured to render HTML (some widgets support a "HTML" mode). This setting could not be inspected from the expression alone.
- **Finding:** No XSS in the known expression; widget render mode is an unverified platform setting.

### 3. Output Handling

**Code-based (observed):**
- `checkAvailability` returns a typed `AvailabilityResult` object (`available`, `code`, `reason`). All fields are produced by controlled logic; none derive from raw user input.
- The UI displays the result as escaped text. The `code` field is shown as an uppercase label; the `reason` field is a human-readable sentence.
- No output is written to a persistent store, network, or DOM attribute.

**Low-code (known):**
- The expression stores `{ available, code, message }` to `availabilityResult` via `storeValue`, then passes `result.message` to `showAlert`.
- The stored object is a structured plain object; no serialization to HTML or executable form.

**Assessment:** Both handle output safely for the current scope.

### 4. Permissions and Public Sharing

**Code-based (observed):**
- No authentication or authorization layer exists.
- The app is a static client-side bundle. Access control is determined entirely by the hosting configuration (e.g., whether the deployed URL is public).
- There are no user roles, sessions, or protected routes.

**Low-code (unverified):**
- The Appsmith implementation has no auth flow in the expression.
- Appsmith supports workspace-level RBAC and per-app public-sharing toggles. Whether public sharing is enabled, and which roles can edit the app, are platform settings that could not be inspected from the expression.
- **Recommendation:** Verify that the Appsmith app's sharing mode matches the intended audience (public view vs. workspace-only) and that edit access is restricted to authorized workspace members.

### 5. Secrets and Connector Access

**Code-based (observed):**
- No secrets, API keys, tokens, or environment variables are referenced in `App.tsx`, `RoomChecker.tsx`, `availability.ts`, or `time.ts`.
- No `fetch`, `XMLHttpRequest`, or network calls exist in the inspected source.

**Low-code (known + unverified):**
- The expression contains no secrets, API keys, or connector references.
- It is unverified whether the Appsmith workspace has configured datasources or connectors (e.g., REST API, database connectors) that are unused by this app but could be accessible from the widget editor.
- **Recommendation:** Confirm that no unused connectors with embedded credentials remain accessible in the workspace.

### 6. Dependency and Platform Update Responsibilities (SCA)

**Code-based (observed):**
- Dependencies are declared in `package.json` and locked in `package-lock.json`. The owner can run `npm audit` and update packages on their own schedule.
- Key dependencies: React, Vite, Tailwind CSS, lucide-react, Vitest. Standard, widely-maintained packages.
- Responsibility for patching is entirely with the project owner.

**Low-code (unverified):**
- Appsmith platform updates (security patches, widget runtime changes) are managed by the workspace admin (self-hosted) or by Appsmith Cloud operators.
- The app author does not control the platform version directly.
- **Recommendation:** If self-hosted, confirm the Appsmith instance is on a supported, patched version. On Appsmith Cloud, verify the tenant is on the current release.

### 7. Safe Manual Runtime Checks (DAST)

**Code-based:**
- The app runs locally via Vite and can be probed with browser DevTools, curl against the dev server, or standard DAST tools. Because there is no server, DAST reduces to client-side input testing (already covered by T1–T8).
- Safe manual checks: enter malformed time strings, extremely long inputs, and non-time characters in the `<input type="time">` fields; observe that `validateInterval` returns `BOUNDS` or `ORDER` rather than crashing.

**Low-code:**
- Manual checks can be performed in Appsmith preview mode by entering invalid values in `Input1` / `Input2` and observing the `showAlert` output.
- Deeper DAST (network-level probing) requires platform access and is out of scope for this review.
- **Recommendation:** Re-run T1–T8 manually in the Appsmith preview after any expression or platform change, since the inline logic is not covered by an automated test suite.

### 8. Remaining Security Risks and Recommendations

| Risk | Implementation | Severity | Recommendation |
|------|----------------|----------|----------------|
| Client-side-only validation | Both | Low (current scope) / High (if extended to real bookings) | Add server-side validation before trusting results for actual booking writes |
| `availability.working.ts` unused duplicate file | Code-based | Informational | Remove to reduce confusion and attack surface |
| `timeToMinutes` does not validate string format before numeric parse | Code-based | Low (NaN caught downstream) | Consider adding an explicit regex or length check in `timeToMinutes` for defense-in-depth |
| Inline JS expression not unit-tested | Low-code | Low (manual testing covers T1–T8) | Re-test manually after any change; consider extracting logic to a testable scope if Appsmith supports it |
| Appsmith public-sharing and RBAC settings unverified | Low-code | Unknown | Verify sharing mode and edit permissions in the workspace admin panel |
| Unused workspace connectors with embedded credentials (unverified) | Low-code | Unknown | Audit workspace datasources and remove unused connectors |
| Appsmith platform version / patch level (unverified) | Low-code | Unknown | Confirm the hosting instance is on a supported, patched release |
| No CSP or security headers configured (unverified for both) | Both | Low (static, no sensitive data) | Add a Content-Security-Policy header at the hosting layer if the app is exposed publicly |

---

## Summary

Both implementations have a minimal attack surface because they are client-only, use fictional data, and have no database, API, authentication, or personal data. The code-based implementation was fully inspected: no XSS, no SQL injection, no secrets, and input validation is present (client-side). The Appsmith implementation's inline expression is equally safe in its known logic, but platform-level security settings (sharing mode, RBAC, connector inventory, platform version) could not be verified from the expression alone and should be confirmed in the workspace admin console. Neither implementation is suitable for enforcing real booking decisions without adding server-side validation.
