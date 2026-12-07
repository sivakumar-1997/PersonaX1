# Security Specification & Payload-First Verification

## 1. Data Invariants
1. A user document `/users/{userId}` can only be read, created, or updated by the verified authenticated owner (`request.auth.uid == userId` and `request.auth.token.email_verified == true`), and its `uid` field must match `request.auth.uid`.
2. An ICP profile `/users/{userId}/icpProfiles/{profileId}` can only be read, listed, created, or deleted by the verified parent user (`request.auth.uid == userId`), and `ownerId` must always equal `request.auth.uid`.
3. `createdAt` and `updatedAt` timestamps must match `request.time`; client-supplied forged timestamps are rejected.
4. All document IDs (`userId`, `profileId`) must match `^[a-zA-Z0-9_\-]+$` and stay within 128 characters.
5. `personas` is strictly bounded to 3 objects and `reasoningBreakdown` / `sources` are strictly bounded by array size (`<= 10`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read/write to `/users/userA` -> `PERMISSION_DENIED`.
2. Unverified email user (`email_verified: false`) attempting to create `/users/userA` -> `PERMISSION_DENIED`.
3. User B (`uid: "userB"`) attempting `get` on `/users/userA` (PII leak test) -> `PERMISSION_DENIED`.
4. User B attempting `list` on `/users/userA/icpProfiles` -> `PERMISSION_DENIED`.
5. User A creating `/users/userA` with spoofed `uid: "userB"` -> `PERMISSION_DENIED`.
6. User A creating `/users/userA` with a shadow field `{ isAdmin: true }` -> `PERMISSION_DENIED`.
7. User A creating `/users/userA/icpProfiles/bad..id` (path ID poisoning) -> `PERMISSION_DENIED`.
8. User A creating `/users/userA/icpProfiles/p1` with `ownerId: "userB"` -> `PERMISSION_DENIED`.
9. User A creating `/users/userA/icpProfiles/p1` with forged `createdAt` timestamp != `request.time` -> `PERMISSION_DENIED`.
10. User A creating `/users/userA/icpProfiles/p1` with `productName` exceeding 120 characters -> `PERMISSION_DENIED`.
11. User A creating `/users/userA/icpProfiles/p1` with `personas` having != 3 elements -> `PERMISSION_DENIED`.
12. User A updating `/users/userA` to mutate immutable `createdAt` or `uid` -> `PERMISSION_DENIED`.
