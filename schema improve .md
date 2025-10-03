# Schema Improvement Suggestions (Suggestions Only — No Code Changes)

Project: GDG-WEBSITE-2025
Date: 2025-09-26
Scope: backend/models (User, Registration, Certificate, Contact, File, RSVP)

This document proposes practical, implementable improvements to your MongoDB/Mongoose schemas. It focuses on data integrity, performance, security, and maintainability. No code changes are included here; this is a planning artifact for discussion and prioritization.

---

## Executive Summary

Priorities:
- Normalize user input (emails lowercased, strings trimmed) and validate aggressively.
- Add composite unique constraints (e.g., per-event registrations/RSVPs) to prevent duplicates.
- Introduce consistent serialization (toJSON) to hide sensitive/internal fields.
- Adopt the right data types (ObjectId refs vs String labels) and appropriate indexes.
- Bound unbounded text with sensible maxlengths; add enums for controlled vocabularies.

Expected benefits:
- Fewer duplicate/invalid records, faster queries under load, simpler API contracts.

---

## Cross‑Cutting Recommendations

1) Input normalization
- Lowercase + trim emails everywhere; optionally store `emailNormalized` if required.
- Trim strings in pre-validate hooks to avoid whitespace duplicates.

2) Validation & constraints
- Add regex and `maxlength` to emails, names, messages, subjects, tags.
- Use `enum` for known lists (branch, year, domain, status, provider).
- Prefer `ObjectId` references where entities relate (e.g., eventId) instead of raw String.

3) Indexes & uniqueness
- Unique on emails where user identity requires it; composite unique for (eventId, email) in Registration/RSVP.
- Add time-ordered compound indexes for dashboards: `(eventId, createdAt)`; `(owner, createdAt)`.
- Consider `collation` or store lowercase for case-insensitive uniqueness on email.

4) Serialization hygiene
- Use `toJSON` transforms to remove: `_id`, `__v`, `password`, tokens, internal flags.
- Mark sensitive fields as `select: false`.

5) Operational & governance
- Add `timestamps: true`, `versionKey: false` consistently.
- Document each index: purpose, read/write tradeoff, expected query.
- Plan background index builds and migrations (outlined below).

---

## Per‑Schema Suggestions

### 1. User
Current highlights: name, email(unique), password (bcrypt), profilePhoto, oauth, timestamps.

Suggestions:
- Email: add `lowercase: true`, `trim: true`, regex (`/^\S+@\S+\.\S+$/`), `maxlength: 254`. Keep unique + index.
- Password: set `select: false` so it doesn’t return by default; ensure toJSON removes it.
- Roles/flags: add `role` enum (`user|admin|moderator`), `emailVerified: Boolean`, `lastLoginAt: Date`.
- OAuth: index provider IDs for quick lookup; keep minimal provider data.
- Security: ensure pre-save rehash runs only when `isModified('password')`.
- Indexes: `{ email: 1 }` unique; provider ids (non-unique). If case-insensitive uniqueness is needed, either store lowercase or use collation.

### 2. Registration (EventRegistrationSchema)
Current highlights: fullName, email, phone, college, year, branch, reason, eventId (String), createdAt.

Suggestions:
- `eventId`: change to `ObjectId` ref to an `Event` model (or keep String if using stable slugs, but document it).
- Dedupe: composite unique `(eventId, email)` to stop duplicate registrations.
- Normalize: `email` lowercase; `phone` pattern (e.g., E.164) if scope is global.
- Status: add `status` enum (`registered|waitlisted|cancelled`); and `source` (`web|mobile`).
- Indexes: `(eventId, createdAt)` for reporting, composite unique `(eventId, email)`.

### 3. Certificate
Current highlights: serialNumber (unique), name, event (String), certificateUrl, verified, timestamps.

Suggestions:
- Identity: keep `serialNumber` for display but add `serialHash` (sha256) to support constant-time lookups.
- Event linkage: prefer `eventId` ref or `eventSlug` if you want denormalized label; avoid raw free text for joins.
- Holder name: bound with `maxlength` (e.g., 120) and `trim`. Consider `holderEmail` for auditing (normalized).
- Lifecycle: add `issuedAt`, optional `expiresAt` (with TTL index) if certificates expire.
- Indexes: unique on `{ serialNumber: 1 }`, index `{ serialHash: 1 }` (optional), `(eventId, createdAt)` for reporting.

### 4. Contact
Current highlights: name, email(regex), subject, message, createdAt, emailSent.

Suggestions:
- Bounds: `maxlength` for `name` (100), `subject` (140), `message` (2000) to prevent unbounded growth.
- Anti-spam: capture `ipHash`, `userAgent` fields (app layer uses them for throttling/reputation).
- Indexes: `(createdAt)`, and `(email, createdAt)` to support support/export flows.
- Normalization: lowercase/trim email; optional validation of forbidden links/keywords at app layer.

### 5. File
Current highlights: name, email, imageUrl, videoUrl, fileUrl, tags (String), timestamps.

Suggestions:
- Ownership: add `owner` (User ObjectId) to enable per-user ACLs.
- Tags: convert from single String to array of lowercase strings; trim entries.
- Metadata: add `mimeType`, `bytes`, `provider` enum (`cloudinary|s3|other`), `checksum` if dedupe is needed.
- Integrity: validate URL formats; decide exclusivity (only one of imageUrl/videoUrl/fileUrl) or a typed union.
- Indexes: `(owner, createdAt)` for dashboards; `tags` (multikey) for search.

### 6. RSVP
Current highlights: name, email(unique), branch, domain, message, timestamps.

Suggestions:
- Scope: add `eventId` (ObjectId ref) and remove global unique on `email`.
- Dedupe: composite unique `(eventId, email)` to allow one RSVP per event per email.
- State: add `status` enum (`going|waitlisted|cancelled`) and optional `notes`.
- Normalization: lowercase/trim email.
- Indexes: `(eventId, createdAt)` and composite unique `(eventId, email)`.

---

## Index Plan (Overview)
- User: unique `{ email: 1 }`; indexes for OAuth IDs; `(createdAt)`
- Registration: unique `{ eventId: 1, email: 1 }`; `{ eventId: 1, createdAt: -1 }`
- Certificate: unique `{ serialNumber: 1 }`; `{ serialHash: 1 }` (opt); `{ eventId: 1, createdAt: -1 }`
- Contact: `{ createdAt: -1 }`; `{ email: 1, createdAt: -1 }`
- File: `{ owner: 1, createdAt: -1 }`; `{ tags: 1 }` (multikey)
- RSVP: unique `{ eventId: 1, email: 1 }`; `{ eventId: 1, createdAt: -1 }`

Notes:
- Prefer storing emails in lowercase to avoid collation nuances.
- Build indexes in background to avoid write stalls; monitor index size.

---

## Backward‑Compatible Rollout (Guidance Only)

1) Prepare
- Add new non-unique indexes in background.
- Add new fields with safe defaults (don’t break reads).

2) Backfill
- Script to normalize emails, trim strings, convert `tags` to arrays, compute `serialHash`.
- If moving to ObjectId refs, map existing String `eventId` to actual Event documents.

3) Enforce
- After backfill and dedupe, add composite unique indexes (e.g., `(eventId, email)`).
- Drop old conflicting constraints (e.g., global unique on RSVP.email).

4) Observe
- Monitor duplicate-key errors, query latency, and index hit rates.
- Add alerts on abnormal error spikes post-deploy.

---

## Anti‑Patterns to Avoid
- Free‑text identifiers used as join keys (prefer ObjectId or stable slugs).
- Returning secrets by default (password, tokens) — always `select:false` + toJSON scrub.
- Unbounded strings; add sensible `maxlength` everywhere user input is stored.
- Global unique on `email` where scope should be per-resource (like RSVPs).

---

## Acceptance Criteria (When you do implement later)
- Emails normalized; duplicate RSVPs/registrations prevented per event.
- Sensitive fields never exposed in serialized JSON.
- Most frequent queries backed by appropriate indexes.
- Indexes documented (what/why) and monitored.

---

## Open Questions (decide before implementation)
- Will `eventId` be migrated to an `Event` collection (ObjectId)? If not, confirm slug strategy.
- Should certificate records expire? If yes, define `expiresAt` TTL.
- Do we need case-insensitive uniqueness for emails via collation or will we enforce lowercase only?
- What are the expected peak query patterns (dashboards, searches) to tune compound indexes?

---

This plan is ready to execute when you’re comfortable. I can turn any subset into PRs with migration scripts and staged rollouts when you decide to proceed.