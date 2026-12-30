# TravelDesk Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Binding**: Every `bookings/{bookingId}` document must have `ownerId == request.auth.uid` on creation, and `ownerId` is immutable on update. Every `users/{userId}` document must satisfy `userId == request.auth.uid` and `uid == request.auth.uid`.
2. **Verified Users Only**: All creates and updates require `request.auth.token.email_verified == true`.
3. **No Self-Assigned Admin**: Users cannot create or mutate any role field to `admin` or `operator`, nor write to `/admins/{adminId}`. Operator access requires either a verified bootstrapped owner email (`adityayadav1236547@gmail.com` with `email_verified == true`) or an existing `/admins/{uid}` record.
4. **PII Isolation**: Emails, phone numbers, and booking details are strictly readable only by the document owner (`resource.data.ownerId == request.auth.uid` / `userId == request.auth.uid`) or a verified operator (`isAdmin()`). No blanket `isSignedIn()` reads or lists exist.
5. **Initial & Terminal State Locking**: New bookings must start with `status == 'Pending'` and `operatorNotes == ''`. Non-admin customers cannot transition a booking to `'Confirmed'`, cannot modify `operatorNotes`, and cannot modify a booking once `status == 'Cancelled'`.
6. **Temporal Integrity**: `createdAt` must equal `request.time` on create and remain immutable on update. `updatedAt` must equal `request.time` on create and update.
7. **Strict Keys & Size Bounds**: Every document write validates exact required + allowed keys via `hasAll` / `hasOnly` (on create) and `affectedKeys().hasOnly(...)` (on update), plus `.size()` limits on every string and numeric range bounds on `passengers` (1–50) and `estimatedFareInr` (0–500000).
8. **Path ID Hardening**: All single-document operations (`get`, `create`, `update`, `delete`) validate document IDs against `^[a-zA-Z0-9_\\-]+$` with max length 128.

## 2. The "Dirty Dozen" Malicious Payloads (All Must Yield `PERMISSION_DENIED`)
1. **Owner Spoofing**: Customer A creates a booking with `ownerId: "customer_b_uid"`.
2. **Self-Confirmed Booking**: Customer creates a booking with `status: "Confirmed"` instead of `"Pending"`.
3. **Shadow Field Injection**: Customer creates a booking including undeclared ghost field `isPaid: true` or `role: "admin"`.
4. **Unverified Email Spoof**: Attacker signs in with `email: "adityayadav1236547@gmail.com"` and `email_verified: false` to list all bookings.
5. **Cross-Tenant PII Read**: Customer A runs `get` on Customer B's booking or `users/{customerB}` profile.
6. **Blanket List Scraping**: Customer A runs unfiltered `list` on `/bookings` without `where('ownerId', '==', customerA.uid)`.
7. **Operator Field Tampering**: Customer updates their own booking to set `operatorNotes: "Free ride approved"` or `status: "Confirmed"`.
8. **Cancelled Booking Resurrection**: Customer updates a booking whose existing `status == "Cancelled"` back to `"Pending"`.
9. **Client Timestamp Forgery**: Customer creates a booking with `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()`.
10. **Passenger / Fare Poisoning**: Customer creates a booking with `passengers: 9999` or `estimatedFareInr: -500` or string `"ten"`.
11. **Oversized String / Resource Exhaustion**: Customer injects a 5,000-character string into `notes` or `fromCity` or an invalid document ID containing `$` / `..` / 200 chars.
12. **Privilege Escalation**: Customer writes directly to `/admins/{theirUid}` or updates `/users/{theirUid}` setting `role: "operator"`.

## 3. Red Team Audit Matrix
- **Identity Spoofing**: Blocked by `ownerId == request.auth.uid`, `customerEmail == request.auth.token.email`, and immutable `ownerId`/`customerEmail`/`referenceCode`.
- **State Shortcutting**: Blocked by `status == 'Pending'` on create, customer update restricted to `'Cancelled'` (cancel action) or pending edits without status change, and terminal `'Cancelled'` lock for non-admins.
- **Value Poisoning**: Blocked by `isValidBooking(incoming())` running before all action checks on both `create` and `update`.
- **Email Spoofing**: Blocked by `request.auth.token.email_verified == true` inside `isAdmin()` and all writes.
- **PII Blanket Leak**: Blocked by strict owner-or-admin checks on `get` and `list` across `/users` and `/bookings`.
- **Query Trust Leak**: Blocked by explicit `resource.data.ownerId == request.auth.uid || isAdmin()` inside `allow list`.
