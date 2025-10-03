# Schema Optimization Report (MongoDB + Mongoose)

Repo: priyanshu-1006/GDG-WEBSITE-2025
Date: 2025-09-26
Scope: backend/models (User, Registration, Certificate, Contact, File, RSVP)

---

## Goals
- Improve data integrity (validation, normalization, enums)
- Reduce query latency (proper data types, indexing)
- Control growth (TTL, bounded string lengths)
- Safer auth flows (password handling, unique constraints)
- Clean serialization (remove secrets, consistent toJSON)

---

## Cross‑Cutting Improvements (Apply to all)

1) Use proper types and bounds
- Email/phone: trim + lowercase + regex + max length
- Strings: add `maxlength` to prevent unbounded growth
- Use `enum` for controlled vocab (branch/year/domain/event types)
- Prefer `ObjectId` references where entities relate (e.g., `eventId`)

2) Standard transforms and options
- `timestamps: true`, `versionKey: false`
- `toJSON: { virtuals: true, transform: (doc, ret) => { delete ret._id; } }`
- `toObject: { virtuals: true }`
- Add `index: true` where you already query frequently

3) Indexing strategy
- Unique: emails, serialNumber, compound unique where appropriate (eventId+email)
- Compound: (owner, createdAt), (eventId, createdAt)
- Text or keyword fields: tags -> array + index
- Collation for case-insensitive email uniqueness (or store lowercase)

4) Validation & sanitization
- Use mongoose validators; add custom validators for phone
- Normalize in pre-validate hooks: emails lowercase, trim strings
- Reject unknown fields at API boundary (Zod/Joi); schemas enforce allowed shapes

5) Security
- Never store plain tokens; remove secrets in `toJSON`
- Limit projection in queries
- Rate-limit verification endpoints

6) Operational
- Add migration scripts for new indexes/fields
- Use `background: true` index builds
- Monitor index sizes and execution plans

---

## Per‑Schema Recommendations

### 1. User.js
Current:
- name, email(unique), password (bcrypt pre-save), profilePhoto, oauth, timestamps.

Issues:
- Email lacks lowercase normalization/format validation
- No `maxlength` constraints; no `toJSON` scrub of password
- oauth sub-doc not indexed; no role/flags

Recommendations:
- Add `lowercase: true`, regex and `maxlength: 254` to email; `unique: true` with index
- Add `select: false` to password; scrub in `toJSON`
- Add `role: { enum: ['user','admin','moderator'], default: 'user' }`
- Optional: `emailVerified: Boolean`, `lastLoginAt: Date`
- Index: `{ email: 1 }` unique; optional `{ 'oauth.google.id': 1 }`, `{ 'oauth.github.id': 1 }`
- Pre-save: guard rehash with `if (!this.isModified('password')) return next()`
- Security: salt rounds 10-12 configurable via env

Example patch (conceptual):
```js
email: { type: String, required: true, unique: true, index: true, trim: true, lowercase: true,
  match: [/^\S+@\S+\.\S+$/, 'Invalid email'], maxlength: 254 }
password: { type: String, required: true, minlength: 8, select: false }
userSchema.set('toJSON', { transform: (doc, ret) => { delete ret.password; return ret; } });
userSchema.index({ email: 1 }, { unique: true });
```

### 2. EventRegistrationSchema.js (Registration)
Current:
- fullName, email, phone, college, year, branch, reason, eventId (String), createdAt.

Issues:
- `eventId` stored as String; no dedupe; no bounds/normalization; no indexes

Recommendations:
- Change `eventId` to `ObjectId` referencing an `Event` collection (or keep String with stable slug)
- Enforce unique per (eventId, email)
- Normalize email lowercase; optional phone regex; add `status: enum['registered','waitlisted','cancelled']`
- Add `source` (web/app)
- Indexes: `{ eventId: 1, createdAt: -1 }`, unique `{ eventId: 1, email: 1 }`

Example:
```js
eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true }
registrationSchema.index({ eventId: 1, email: 1 }, { unique: true });
```

### 3. CertificateSchema.js
Current:
- serialNumber (unique), name, event, certificateUrl, verified, timestamps

Issues:
- `name`/`event` free text; potential duplicates; no normalization

Recommendations:
- Store `holderName` with `maxlength`; `eventId` ref or `eventSlug`
- Precompute `serialHash` (sha256) for constant-time verify; keep `serialNumber` as presented ID
- Indexes: unique `{ serialNumber: 1 }`, also `{ serialHash: 1 }` (optional for lookup)
- Add `issuedAt` date; optional `expiresAt` with TTL index if expiring

Example:
```js
certificateSchema.index({ serialNumber: 1 }, { unique: true });
certificateSchema.index({ serialHash: 1 });
```

### 4. ContactSchema.js
Current:
- name, email (regex), subject, message, createdAt, emailSent

Issues:
- No rate/spam constraints at schema level; long messages possible

Recommendations:
- Add `maxlength` (name 100, subject 140, message 2000)
- Add `userAgent`, `ipHash` to aid dedupe/rate limiting (logic at app layer)
- Index `{ createdAt: -1 }`; optional `{ email: 1, createdAt: -1 }` for support tooling

### 5. File.js
Current:
- name, email, imageUrl, videoUrl, fileUrl, tags (String), timestamps

Issues:
- `tags` is comma string; difficult to query; no owner concept; no size/type metadata

Recommendations:
- Convert `tags` to `[{ type: String, trim: true, lowercase: true }]` array
- Add `owner` (User ObjectId), `mimeType`, `bytes`, `provider: enum['cloudinary','s3']`
- Indexes: `{ owner: 1, createdAt: -1 }`, `{ tags: 1 }` (multikey)
- Validate URL formats; enforce either imageUrl/videoUrl/fileUrl, not all

Example:
```js
tags: [{ type: String, trim: true, lowercase: true }]
fileSchema.index({ owner: 1, createdAt: -1 });
```

### 6. RSVP.js
Current:
- name, email(unique), branch, domain, message, timestamps

Issues:
- `email` unique globally blocks multiple RSVPs; missing event context

Recommendations:
- Add `eventId` (ObjectId ref) and make uniqueness composite: (eventId, email)
- Optional fields: `status: enum['going','waitlisted','cancelled']`, `notes`
- Index `{ eventId: 1, createdAt: -1 }`, unique `{ eventId: 1, email: 1 }`
- Normalize email lowercase; remove global `unique: true` on email

---

## Index Plan (Summary)
- User: unique(email), oauth provider ids (non-unique), createdAt
- Registration: unique(eventId+email), (eventId, createdAt)
- Certificate: unique(serialNumber), serialHash (opt), issuedAt
- Contact: (createdAt), (email, createdAt)
- File: (owner, createdAt), tags (multikey), createdAt
- RSVP: unique(eventId+email), (eventId, createdAt)

Use `collation: { locale: 'en', strength: 2 }` or `lowercase: true` to ensure case-insensitive uniqueness on emails.

---

## Data Migration & Rollout

1) Prepare
- Add new fields with defaults (non-breaking)
- Add background indexes (non-unique first), check sizes and performance

2) Backfill
- Write migration script(s):
  - Normalize emails to lowercase; trim strings
  - Compute `serialHash` from `serialNumber`
  - Convert `tags` string -> array
  - For RSVP/Registration, backfill `eventId` if a separate Event collection exists

3) Enforce
- After data clean, add unique composite indexes
- Remove old unique constraints (e.g., RSVP.email)

4) Observe
- Monitor error rates and index performance
- Add alerts on duplicate key errors and validation failures

---

## Example Mongoose Patterns

```js
// Normalize inputs
schema.pre('validate', function(next) {
  if (this.email) this.email = this.email.trim().toLowerCase();
  if (this.name) this.name = this.name.trim();
  next();
});

// Hide sensitive fields
schema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    delete ret.refreshToken;
    return ret;
  }
});

// Case-insensitive unique email
UserSchema.index({ email: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

// Composite unique index
RegistrationSchema.index({ eventId: 1, email: 1 }, { unique: true });

// TTL index (if applicable)
TokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

---

## Acceptance Criteria
- All emails normalized; duplicate registrations prevented per-event
- Sensitive fields not returned by default
- `find()` queries use indexed fields; p95 latency improved
- Documented indexes with rationale; migrations executed safely

---

## Next Steps (I can implement)
- Apply RSVP composite index and remove global unique email
- Add email normalization + `select:false` to `User.password`
- Convert Registration.eventId to ObjectId and add unique(eventId+email)
- Change File.tags to array + indexes; add owner reference
- Add `toJSON` transforms across schemas
- Provide a simple Node migration script and run on dev DB
