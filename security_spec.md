# Security Specification — Planner 2027 (Multi-User Firestore)

## Data Invariants

1. **Strict UID Isolation**: Every document lives under `/users/{userId}/...`. Access (`get`, `list`, `create`, `update`, `delete`) is allowed only when `request.auth != null && request.auth.uid == userId`.
2. **Owner Field Integrity**: `uid` (on `UserProfile`) and `ownerId` (on `PlannerMeta` and `PlannerDay`) must strictly equal `request.auth.uid` on create and remain immutable on update.
3. **No Shadow Fields**: Create operations validate exact allowed keys (`hasAll` + `hasOnly`). Update operations validate both the entity blueprint helper AND `affectedKeys().hasOnly(...)`.
4. **Server Timestamp Integrity**: `createdAt` (on create) and `updatedAt` (on create and update) must equal `request.time`.
5. **Bounded Payloads & Nested Maps**: Strings, arrays, maps, and numbers enforce strict `.size()` and range caps. Array element shapes (`goals`, `tasks`, `tx`, `timeLogs`) validate allowed keys, types, and bounds.
6. **Path Variable Hardening**: `userId` is validated with `^[a-zA-Z0-9_\-]+$` (1–128 chars). `dayId` must be a valid calendar date format `^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$`.
7. **PII Isolation**: User email lives exclusively under `/users/{userId}/profile/info` with owner-only access, email format validation, and case-insensitive match against `request.auth.token.email` when present.
8. **Global Default-Deny**: Top-level `match /{document=**} { allow read, write: if false; }` blocks all unlisted paths.

## Note on Email Verification Gate
- New email/password signups automatically receive a verification email, and unverified users see a non-blocking banner with resend/refresh buttons.
- Existing accounts are **not** locked out by a hard `email_verified` rule until the app owner verifies all existing users have confirmed their emails.

## Adversarial Test Cases

1. Unauthenticated `GET` `/users/alice-test/profile/info` -> `403 PERMISSION_DENIED` (verified live).
2. Unauthenticated `GET` `/users/alice-test/planner/meta` -> `403 PERMISSION_DENIED` (verified live).
3. Unauthenticated `LIST` `/users/alice-test/days` -> `403 PERMISSION_DENIED` (verified live).
4. Unauthenticated `GET` `/admin/config` -> `403 PERMISSION_DENIED` (verified live).
5. Unauthenticated `CREATE` `/users/alice-test/days/2027-01-01` -> `403 PERMISSION_DENIED` (verified live).
6. Unauthenticated `CREATE` `/admin/pwn` -> `403 PERMISSION_DENIED` (verified live).
7. Unauthenticated `PATCH` `/users/alice-test/planner/meta` -> `403 PERMISSION_DENIED` (verified live).
8. Unauthenticated `DELETE` `/users/alice-test/days/2027-01-01` -> `403 PERMISSION_DENIED` (verified live).
9. Authenticated Bob reading/listing/writing Alice's `/users/alice/...` -> denied by `isOwner(userId)` and `resource.data.ownerId == request.auth.uid`.
10. Alice creating day `2027-99-99` (invalid calendar month/day) -> denied by `isValidDayId`.
11. Alice writing `tasks[0]`, `tx[0]`, or `timeLogs[0]` with wrong types or shadow fields -> denied by `isValidPlannerDay`.
12. Malicious backup JSON with `__proto__`, `constructor`, invalid enums, or oversized fields -> sanitized/rejected by `safeParseJson`, `hasValidPlannerBackup`, `sanitizeDayForCloud`, `sanitizeMetaForCloud`, and `parseCloudDay`.
