# SpeakUp Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` contains private email and profile details; only `request.auth.uid == userId` can read or write it. Listing `/users` is globally denied.
2. **Verified Identity**: All create/update/delete operations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Master Gate**: Every subcollection document under `/users/{userId}/{subcollection}/{docId}` requires the parent `/users/{userId}` document to exist and `userId == request.auth.uid`.
4. **Immutable Ownership & Timestamps**: `uid` / `userId` and `createdAt` can never change on update. `createdAt == request.time` on create; `updatedAt == request.time` on update.
5. **Strict Schema & Bounds**: Every string has a `.size()` upper bound; every array has a `.size()` limit and type check; `hasOnly()` blocks shadow fields on both create and update.
6. **Immutable Sessions**: Practice sessions in `/users/{userId}/sessions/{sessionId}` are write-once records (updates denied) to prevent score tampering.

## 2. The Dirty Dozen Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Cross-User PII Read**: User B reads `/users/userA`.
2. **Global Users Scrape**: User A lists `/users`.
3. **Unverified Email Write**: Authenticated user with `email_verified: false` creates `/users/{uid}`.
4. **Identity Spoofing**: User A creates `/users/userA/vocabulary/w1` with `userId: "userB"`.
5. **Shadow Field Injection**: User A updates `/users/userA` injecting `{ isAdmin: true }`.
6. **Oversized ID Poisoning**: User A writes to `/users/userA/journal/<200-char-id>` or invalid chars `../hack`.
7. **Timestamp Forgery**: User A creates `/users/userA/journal/e1` with backdated `createdAt`.
8. **Immutable Field Mutation**: User A updates `/users/userA/vocabulary/w1` changing `createdAt` or `userId`.
9. **Score Out-of-Range Poisoning**: User A logs `/users/userA/sessions/s1` with `score: 9999`.
10. **Session Score Tampering**: User A updates an existing `/users/userA/sessions/s1` to raise `score`.
11. **Unbounded Array Flood**: User A sets `tags` with 50 items on `/users/userA/journal/e1` (max 10).
12. **Orphaned Subcollection Write**: User A creates `/users/userA/vocabulary/w1` before `/users/userA` exists.
