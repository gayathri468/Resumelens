// Security rule specification test cases matching security_spec.md "Dirty Dozen" payloads.
// Execute against the Firebase Rules Emulator when running local emulator verification.
export const dirtyDozenCases = [
  { id: 1, name: 'Identity spoofing on job create', collection: 'jobs', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Self-assigned admin role on user profile', collection: 'users', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Shadow field injection (isVerified: true)', collection: 'candidates', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Cross-tenant candidate PII get', collection: 'candidates', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Blanket un-scoped candidate list query', collection: 'candidates', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Orphaned screening referencing foreign jobId', collection: 'screenings', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Forged client timestamp on job create', collection: 'jobs', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Immutable field mutation on screening update', collection: 'screenings', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Out-of-bounds score value poisoning (999)', collection: 'screenings', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Tampering with append-only auditLogs', collection: 'auditLogs', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Invalid document ID poisoning', collection: 'jobs', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Write attempt with email_verified == false', collection: 'jobs', expected: 'PERMISSION_DENIED' },
] as const;
