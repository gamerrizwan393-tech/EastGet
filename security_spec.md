# EasyGet Firestore Security Specification

## 1. Data Invariants
1. Default-deny catch-all closes every unmapped path.
2. Users can only read, create, update, or delete their own `/users/{userId}` document and `/users/{userId}/downloads/{downloadId}` subcollection; admins have explicit override access.
3. Self-assigned privilege escalation is impossible: users creating their own profile must set `role == 'User'` and `status == 'Active'`, and cannot mutate `role`, `status`, or `userId` on update.
4. Only trusted admins (present in `/admins/{uid}` or verified `gamerrizwan393@gmail.com`) can write to `/siteConfig`, `/ads`, `/tools`, `/platforms`, `/admins`, or read/write `/systemConfig`.
5. Public `/contactMessages` accepts validated creates only; reading, listing, and deleting are restricted to admins.
6. Every document ID passes `isValidId()` (alphanumeric, `_`, `-`, max 128 chars), every string enforces `.size()`, arrays are capped, and server timestamps equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads
1. **Self-Admin Escalation**: `users/u1` create with `{ role: "Super Admin" }` -> DENIED.
2. **Role Tamper Update**: `users/u1` update changing `role` to `"Admin"` -> DENIED.
3. **Ghost Shadow Field**: `users/u1` create with extra field `{ isVIP: true }` -> DENIED (`hasOnly`).
4. **Cross-User PII Read**: `u2` reading `users/u1` -> DENIED.
5. **Cross-User History Write**: `u2` writing `users/u1/downloads/d1` -> DENIED.
6. **Spoofed Owner UID**: `u1` creating `users/u1/downloads/d1` with `{ userId: "u2" }` -> DENIED.
7. **Unverified Admin Email Spoof**: Token with `email: "gamerrizwan393@gmail.com"` and `email_verified: false` -> DENIED.
8. **ID Poisoning**: Document ID with spaces or >128 chars -> DENIED (`isValidId`).
9. **String Exhaustion**: `users/u1` update with `bio` > 500 chars -> DENIED.
10. **Client Timestamp Forgery**: `createdAt` not equal to `request.time` -> DENIED.
11. **Public Ad Tampering**: Non-admin writing `/ads/ad_top` -> DENIED.
12. **Public Contact Scraping**: Non-admin listing `/contactMessages` -> DENIED.
