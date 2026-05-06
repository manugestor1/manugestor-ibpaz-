# Security Specification - Manutenção IBPaz

## Data Invariants
1. A task must have a title, status, priority, category, and group.
2. A task must track who created it (`requesterId`).
3. Only signed-in users can view or create tasks.
4. Only the requester or an admin can update sensitive task fields (like title or description).
5. Any user can update the `status` or `priority` if they are working on the task (to be refined).
6. Timestamps `createdAt` and `updatedAt` must be accurate.

## The Dirty Dozen Payloads
1. Create task without title (Integrity).
2. Create task with 1MB description (Denial of Wallet).
3. Update task `requesterId` to another user (Identity Spoofing).
4. Update task as an unauthenticated user (Unauthorized Access).
5. Delete a task as a non-admin (Privilege Escalation).
6. Create task with invalid status (Integrity).
7. Update `createdAt` field (Immutability).
8. Inject script in title (XSS/Poisoning).
9. Create task with malicious ID (ID Poisoning).
10. Update `updatedAt` to a past timestamp (Temporal Integrity).
11. List tasks without being logged in (Privacy Leak).
12. Create a user profile with `role: admin` (Privilege Escalation).
