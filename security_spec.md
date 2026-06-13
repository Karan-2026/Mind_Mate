# Security Specification & "Dirty Dozen" Payloads

## 1. Data Invariants
- **Profile Integrity**: A user can only access or modify their own profile data (`/users/{userId}`). No authenticated user can view or alter another student's exam milestones.
- **Log Ownership**: Daily stress and check-in logs must reside hierarchically under the authenticated user's profile (`/users/{userId}/logs/{logId}`). Users are barred from inserting logs into another user's history path.
- **Chat Privacy**: Mentorship conversations and stress reflections are strictly private. All `/users/{userId}/chats/{chatId}` writes must belong solely to the active `request.auth.uid`.

## 2. The "Dirty Dozen" Payloads
These payloads attempt to breach security borders, bypass schema safety gates, or escalate privileges:

1. **Identity Spoofing** - Create profile where target `{userId}` is `alice_uid` but payload Uid is `bob_uid`.
2. **Milestone Forgeries** - Push log into other student's collection.
3. **Empty Field Hijacking** - Attempt profile creation with complete empty string fields.
4. **Invalid Score Injection** - Write a mood score of `10` or a negative `-1` score.
5. **Denial of Wallet payload** - Inject a giant `500KB` string key-value payload into the profile name.
6. **Malicious ID injection** - Inject characters or long scripts as `{logId}`.
7. **Type-Mismatch bypass** - Inject study hours target configuration as string instead of double digit numbers.
8. **PII Blanket Scraping** - Bob fetches Alice's secure email or profile payload.
9. **Log Temporal Forgery** - Submitting log dates in unexpected format or empty tags.
10. **State Shortcutting** - Bob updates Alice's daily logs directly.
11. **Chat Spoofing** - Chat message sender value set to invalid strings instead of "student" | "ai".
12. **Ghost Field Mutation** - Adding a hidden "isAdmin" privilege field to the UserProfile payload.

## 3. The Rules Audit Proof Matrix
All "Dirty Dozen" payloads listed above must return `PERMISSION_DENIED` under the security rules fortress.
