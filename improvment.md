# GDG Website – Actionable Improvements and Feature Roadmap (v2.0+)

This document gives an end-to-end improvement plan with quick wins (do-now), professional improvements (short/medium term), per-file suggestions, new features, and operational upgrades. It is crafted for this codebase structure and team context.

- Repo: `priyanshu-1006/GDG-WEBSITE-2025`
- Date: 2025-09-25

---

## Executive Summary

Focus on four tracks in parallel:
1) Security & Reliability (env vars, headers, validation, auth flows)
2) DX & Maintainability (TypeScript adoption, lint/format, modularization)
3) UX & Performance (routing, state, images, code-splitting)
4) Product Growth (events, certificates, LMS-lite, notifications, analytics)

Timeboxed path:
- Week 1–2: Quick wins + security hardening + CI lint/test
- Week 3–6: TS migration slices + API contracts + component refactor
- Week 7–10: Feature upgrades (admin portal, RSVP analytics, cert verify 2.0)

---

## Quick Wins (Do Now – 1–3 Days)

- Move all secrets to `.env` and reference via config modules (`process.env`).
- Add security middleware: `helmet`, strict CORS, rate-limiters, `express-mongo-sanitize`, `xss-clean`.
- Unify API error shape: `{ success: false, message, code, details }` from a central error handler.
- Add request validation (Zod/Joi/Celebrate) on all routes.
- Turn on ESLint + Prettier + import ordering; fix obvious warnings.
- Break oversized React files (e.g., `Team.jsx`) into smaller presentational chunks.
- Image hygiene: compress large images, use `loading="lazy"`, responsive sizes, and `srcset`.
- Introduce absolute imports with `jsconfig.json` or `tsconfig.json` paths (e.g., `@/components/...`).
- Add `.nvmrc`/engines, pin Node & package versions; run `npm audit`.
- Add basic unit tests for controllers and key components; snapshot test page shells.

---

## Professional Improvements (2–8 Weeks)

### Frontend (React + Vite)
- Adopt TypeScript incrementally (`allowJs`, migrate contexts, utils, API clients first).
- Introduce React Query for server state (auth user, events, RSVP, cert verify).
- Centralize API client with Axios instance, interceptors for JWT/refresh.
- Implement route-level code-splitting, skeletons, and suspense boundaries.
- Extract a design system: buttons, inputs, cards, modals; theme tokens in one place.
- Build accessibility into components (keyboard focus, aria, color contrast).
- Add error boundaries and toast patterns for network failures.

### Backend (Express + MongoDB)
- Layered architecture: `routes -> controllers -> services -> repositories`.
- DTO + validation per endpoint, map to Mongoose models; never trust req.body.
- JWT refresh token rotation, httpOnly cookies, short-lived access tokens.
- Request ID + structured logging (winston/pino) with correlation across requests.
- Indexes for frequent queries; add TTL where relevant (e.g., verification OTP).
- File uploads: validate mime/size, move to presigned uploads where possible.
- Pagination & filtering for list endpoints; consistent query param schema.
- Add OpenAPI (Swagger) docs and publish at `/docs` in non-prod.

### DevOps & Quality
- CI: lint, typecheck, unit tests, build; block PRs on red.
- CD: preview deployments (Vercel frontend, Vercel/Render backend) per PR.
- Error monitoring: Sentry (frontend + backend) + uptime heartbeats.
- E2E tests: Cypress happy paths (auth, register event, RSVP, certificate verify).

---

## Per-File Recommendations (Targeted)

Note: Suggestions are tailored to files present in the repo tree. Apply incrementally.

### Backend

- `backend/index.js`
  - Add `helmet`, `cors` with explicit origin list, `compression`, `morgan` (dev only), rate limit on `/api/`.
  - Global error handler with four-arg signature; 404 handler; async wrapper utility.
  - Health endpoints: `/healthz` (liveness) and `/readyz` (readiness: DB ping).
  - Mount API under `/api/v1` and version routes.

- `backend/config/database.js`
  - Read `MONGODB_URI` from env; add connection retry/backoff and event listeners (`connected`, `error`, `disconnected`).
  - Set `mongoose.set('strictQuery', true)`; tune pool size; expose `connectDB()`.

- `backend/config/cloudinary.js`
  - Read `CLOUDINARY_URL`/keys from env; export initialized singleton; validate presence on boot.

- `backend/config/passport.js`
  - Use env-based provider keys/callbacks; scope to least privilege; serialize minimal profile to JWT.
  - Ensure CSRF state parameter is enforced for OAuth flows.

- `backend/config/nodemailer.js`
  - Use transport from env (SMTP/SendGrid). Add from-address, default templates; avoid plain creds in repo.

- `backend/middlewares/authMiddleware.js` & `isAuthenticated.js`
  - Verify access token, handle expiry, attach user to `req.user` from DB/cache.
  - Add role-based guard (admin/moderator) where needed.

- `backend/models/*.js`
  - Add schema-level validation, indexes, `toJSON` transforms to remove sensitive fields (`password`, tokens).
  - Hash passwords with `bcrypt` in pre-save; method `comparePassword`.
  - Add `timestamps: true` and useful virtuals.

- `backend/controllers/*.js`
  - Split controller logic into service calls; no direct DB access in controllers.
  - Uniform success response `{ success: true, data }`.
  - Wrap async with centralized error utility; map known errors to 4xx.

- `backend/routes/*.js`
  - Add celebrate/Zod validators per route; document route purpose.
  - Prefer `Router().use('/feature', featureRouter)` under `/api/v1`.

- `backend/controllers/fileUpload.js` & `routes/FileUpload.js`
  - Validate file types (MIME whitelist), size limits, and scan if feasible.
  - Use Cloudinary signed uploads from frontend when possible to avoid piping blobs through server.

- `backend/controllers/RegisterEvent.js`, `models/EventRegistrationSchema.js`
  - Add unique constraint per (eventId, email) to avoid duplicate registrations.
  - Normalize phone/email; store timezone-aware date; soft delete flag.
  - Provide export CSV endpoint with auth.

- `backend/controllers/CertificateController.js`, `routes/certificateVerifyRoute.js`, `models/CertificateSchema.js`
  - Store hash of certificate ID; verification endpoint should be idempotent and constant-time compare.
  - Add QR generation endpoint that encodes verify URL; rate-limit verifies.

- `backend/controllers/rsvpcontroller.js`, `models/RSVP.js`, `routes/RSVProutes.js`
  - Enforce event capacity; waitlist; promote on cancel; emit notifications.

- `backend/controllers/authController.js`, `routes/authRoutes.js`, `models/User.js`
  - Add email verification flow; password reset tokens (hashed + TTL); device/session tracking and revoke.

- `backend/controllers/fetchFiles.js`, `models/File.js`
  - Index by `owner`, `createdAt`; add pagination & ACL (owner/admin).

- `backend/controllers/CreateContact.js`, `models/ContactSchema.js`
  - Add spam protection (hCaptcha/Cloudflare Turnstile); throttle per IP/email; auto-reply template.

### Frontend

- `frontend/src/main.jsx`, `App.jsx`
  - Add ErrorBoundary, Suspense wrappers, and a top-level QueryClientProvider.
  - Configure Router with lazy-loaded routes and route-level loaders.

- `frontend/src/contexts/AuthContext.jsx`, `contexts/useAuth.js`
  - Convert to TS; keep auth state minimal (tokens in httpOnly cookies); expose `useAuth` hook with methods.

- `frontend/src/components/*`
  - Extract reusable primitives: `Button`, `Input`, `Card`, `Modal`, `Spinner`, `Toast`.
  - Ensure semantic HTML and proper ARIA; keyboard trap in modals; focus rings.
  - For `EventHeader.jsx`, ensure responsive typography with clamp().

- `frontend/src/pages/*`
  - Split large containers (e.g., `Team.jsx`) into `TeamGrid`, `TeamCard`, `TeamFilters`; load team data from JSON/static file or API.
  - Add skeletons for Certificate/Events pages; optimistic updates with React Query.

- `frontend/src/sections/*`
  - Make sections pure and data-driven; props define content; add unit tests for render paths.

- `frontend/src/lib/utils.js`
  - Move to `lib/` utilities with tests; add date/format helpers with unit tests.

- `frontend/src/styles/*`
  - Consolidate theme tokens; avoid deep CSS selectors; prefer utility classes + small CSS modules.

- `frontend/Upload/Uploadbox.jsx`
  - Validate file size/types client-side; use signed upload directly to Cloudinary; show progress and cancel.

---

## API Contracts (Proposed)

- Standardize envelope: `{ success, data, error? }`.
- Pagination: `?page=1&limit=20&sort=-createdAt` -> `{ data, meta: { page, limit, total, hasMore } }`.
- Errors: `{ success: false, code, message, details? }` with HTTP semantics.

---

## Security Hardening Checklist

- Helmet with strict `contentSecurityPolicy` and `crossOriginResourcePolicy`.
- CORS: explicit origins, methods, credentials; block `*` in prod.
- Rate limit auth and verify routes; slow-down on repeated failures.
- Input validation + sanitization; reject unknown fields.
- Secrets in env; rotate keys; add secret scanning (gitleaks).
- Use httpOnly/secure cookies for refresh token; short-lived access token.
- Disable `x-powered-by`; set `SameSite` cookies.
- Audit dependencies; renovate bot for updates.

---

## Performance Plan

- Frontend: code-splitting, prefetch critical routes, image optimization (`<img width/height>`; `srcset`), memoization, avoid prop drilling.
- Backend: cache hot GETs in Redis, use `lean()` queries, add indexes, avoid N+1 queries, GZIP/ Brotli compression.
- DB: review slow logs; add compound indexes; use projections to limit fields.

---

## Testing Strategy

- Unit tests: controllers/services, utils, React components.
- Integration: API endpoints with Supertest & an in-memory MongoDB.
- E2E: Cypress flows (auth -> register event -> certificate verify).
- Contract tests: schema validation of responses.
- Coverage: min 70% rising to 85%.

---

## CI/CD Pipeline

- GitHub Actions:
  - job: install -> lint -> typecheck -> test -> build
  - upload coverage; comment on PRs; preview deploy (Vercel front + Serverless back)
- Secrets managed via GitHub Environments; protected branches, required checks.

---

## Observability

- Sentry for FE/BE; capture release versions.
- Pino/Winston JSON logs; Request ID middleware; aggregate in Logtail/ELK.
- Health checks + uptime monitors.

---

## Accessibility & SEO

- Keyboard navigation, skip links, focus traps.
- Landmarks, headings, alt text, form labels, color contrast.
- Meta tags, OpenGraph, sitemap.xml, robots.txt.
- Structured data (events) for better search visibility.

---

## Feature Ideas & Roadmap (Product)

- Admin Panel 2.0: manage events/RSVP/certificates/files, role-based access.
- Certificate Verify 2.0: QR codes, shareable verify pages, analytics.
- RSVP Enhancements: capacity + waitlist + reminders, calendar invites (ICS).
- Event Insights: heatmaps, engagement metrics, CSV exports.
- LMS-lite: curated tracks, progress, quizzes, completion certificates.
- Notifications: email + optional push, digest summaries.
- PWA: offline homepage, add-to-home-screen, background sync for forms.
- Internationalization: i18n-ready content, en/hi locales.
- Profile Pages: badges, skills, project showcases.

---

## Migration Notes (TS & Structure)

- Start with `tsconfig.json` and migrate `contexts`, `lib`, `utils`, `models`.
- Introduce `@types/express`, `@types/jsonwebtoken`, etc.; fix types piecemeal.
- Keep public API contracts stable; version as `/api/v1`.

---

## References & Useful Packages

- Security: `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `xss-clean`, `hpp`
- Validation: `celebrate`/`Joi` or `zod`
- Docs: `swagger-ui-express` + `swagger-jsdoc`
- Logging: `pino`/`winston`, `morgan` (dev)
- Testing: `jest`, `supertest`, `vitest`, `react-testing-library`, `cypress`
- State: `@tanstack/react-query`, `zustand`

---

## Acceptance Criteria for “Done”

- All secrets in env; security headers active; 0 high CVEs.
- Lint/typecheck pass; CI green; coverage >= 70%.
- Largest files split; design system primitives present.
- API documented; pagination/filters standardized.
- At least one feature enhancement shipped (e.g., RSVP capacity/waitlist).

---

Maintained by: GDG on Campus MMMUT dev team. Contributions welcome via PR with linked issue and checklist above.
