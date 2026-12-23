# HireWise AI Security Specification

## 1. Data Invariants
1. Every document in `jobs`, `candidates`, `screenings`, `auditLogs`, and `evaluations` belongs strictly to one authenticated, email-verified recruiter (`ownerId == request.auth.uid`).
2. Candidate PII (`email`, `phone`, `fullName`, `rawTextExcerpt`) is strictly isolated to its owning recruiter (`ownerId == request.auth.uid`); cross-user reads and blanket list queries are denied.
3. User profiles in `/users/{userId}` are readable and writable only by `request.auth.uid == userId`, and the `role` field is locked to `"recruiter"` to prevent privilege escalation.
4. `ownerId`, `id`, and `createdAt` are immutable across updates. All `createdAt` / `updatedAt` timestamps must equal `request.time`.
5. Creating a `screening` requires verifying that both the referenced `jobId` and `candidateId` exist and belong to `request.auth.uid`.
6. Rubric weights on every `job` are numbers bounded in `[0, 100]` and sum to `100`.
7. `auditLogs` are strictly append-only (updates and deletes are denied) and must reference an existing `screening` owned by `request.auth.uid`.
8. Every document ID matches `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
9. Every string has an explicit `.size()` bound and every array has an explicit `.size() <= MAX` bound.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing (Job)**: Create `/jobs/job_1` with `ownerId: "victim_uid"` as `"attacker_uid"` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin Role (User)**: Create `/users/attacker_uid` with `role: "admin"` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection (Candidate)**: Create `/candidates/cand_1` with an extra `isVerified: true` field -> `PERMISSION_DENIED`.
4. **Cross-Tenant PII Read (Candidate)**: `get /candidates/victim_cand_1` as `"attacker_uid"` -> `PERMISSION_DENIED`.
5. **Blanket List Query (Candidate)**: `list /candidates` without `where('ownerId', '==', auth.uid)` -> `PERMISSION_DENIED`.
6. **Orphaned Screening Creation**: Create `/screenings/scr_1` referencing a non-existent or victim-owned `jobId` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Create `/jobs/job_2` with client-supplied `createdAt: "2020-01-01T00:00:00Z"` instead of server timestamp -> `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: Update `/screenings/scr_1` attempting to mutate `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
9. **Value Poisoning (Score Out of Bounds)**: Update `/screenings/scr_1` with `overallScore: 999` or string type -> `PERMISSION_DENIED`.
10. **Audit Log Tampering**: Attempt `update` or `delete` on `/auditLogs/log_1` -> `PERMISSION_DENIED`.
11. **ID Poisoning**: Create `/jobs/` with a 1.5KB or special-character document ID (`"../../bad"`) -> `PERMISSION_DENIED`.
12. **Unverified Email Write**: Write to `/jobs/job_3` when `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
