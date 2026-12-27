# Portfolio Security Specification

## Data Invariants
1. **Default-Deny Catch-All**: Every path not explicitly matched is denied for both read and write.
2. **Published-Only Public Read**: Unauthenticated visitors may `get` or `list` records ONLY when `resource.data.published == true`. Draft/unpublished items are visible strictly to the verified admin.
3. **Verified Admin Writes Only**: Create, update, and delete on all portfolio collections require `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped owner email (`devanathdevanath36@gmail.com`) or a matching `/admins/{uid}` document.
4. **No Client Self-Promotion**: `/admins/{uid}` denies all client `create`, `update`, and `delete` operations.
5. **Parent Integrity (Master Gate)**: Documents in `/projects/{projectId}/technologies/{techId}` and `/projects/{projectId}/images/{imageId}` require `projectId` to match the parent wildcard and require the parent `/projects/{projectId}` document to exist on create.
6. **Strict Schema & Immutability**: Every create checks `hasAll` + `hasOnly`, string/array size limits, URL schemes (`https://`), `createdAt == request.time`, `updatedAt == request.time`, and `updatedBy == request.auth.uid`. Every update preserves immutable `createdAt` (and `projectId` on subcollections) and restricts keys via `affectedKeys().hasOnly(...)`.

## Dirty Dozen Adversarial Payloads (Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Draft Read**: Unauthenticated `get('/projects/draft-1')` where `published == false`.
2. **Unauthenticated List Without Filter**: Unauthenticated `list('/projects')` missing `where('published', '==', true)`.
3. **Unauthenticated Create**: Anonymous `create('/certificates/c1', {...})`.
4. **Non-Admin Signed-In Write**: Signed-in verified user (`other@example.com`) `create('/skills/s1', {...})`.
5. **Unverified Admin Email Spoof**: Signed-in user with `email == 'devanathdevanath36@gmail.com'` and `email_verified == false` calling `update('/siteConfig/profile', {...})`.
6. **Privilege Escalation**: Signed-in user `create('/admins/<uid>', { email: '...' })`.
7. **Shadow Field Injection**: Admin `create('/skills/s2', { ..., isAdmin: true })`.
8. **ID Poisoning**: Admin `create('/projects/' + 'a'.repeat(200), {...})`.
9. **Value Poisoning on Update**: Admin `update('/certificates/c1', { fileSizeBytes: 999999999 })` (> 10 MB).
10. **Bad URL Scheme**: Admin `create('/socialLinks/l1', { ..., url: 'javascript:alert(1)' })`.
11. **Forged Timestamp / Author**: Admin `create('/experience/e1', { ..., createdAt: '2020-01-01', updatedBy: 'fake-uid' })`.
12. **Orphaned Subcollection Write**: Admin `create('/projects/nonexistent/images/img1', { projectId: 'nonexistent', ... })`.
