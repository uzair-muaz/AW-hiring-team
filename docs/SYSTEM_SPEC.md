# Hiring Agency Job Portal — System Specification

> **This is the original plan, kept for reference. It does not describe the system as built.**
> It was written before any code, for a general job portal. For the system as it is on 21 December 2026, read:
>
> - [README.md](../README.md): how the app is built and run, and what the portal does
> - [FEATURES.md](FEATURES.md): every feature and whether it is live
> - [RELEASES.md](RELEASES.md): what is built next, in order
>
> Where the product went a different way:
>
> | The plan says | What was built |
> | --- | --- |
> | A minimal black landing page | The full AW-TEAM marketing site |
> | Sessions with Auth.js or Lucia, kept in the database | A signed JWT in the `ha_session` cookie, lasting 7 days |
> | Redis, PostGIS and ranking by distance | PostgreSQL alone. Search ranks by text match, chosen sectors and shifts, viewed roles and how new a role is. The query can also weigh distance, but the profile page has no field for a position, so it plays no part |
> | Resume upload | Not built. Document upload is item 6 of the build order |
> | Agency settings, user management, an audit log | Not built |
> | Email notifications, email verification, password reset | Not built. Item 1 of the build order |
> | Recruiter pages at `/dashboard/admin/applications` | An overview at `/dashboard/admin` and one pipeline per job under `/dashboard/admin/jobs` |
>
> Sections 5 and 6 (search algorithms and database tables) are the furthest from the code. The search is in [`internal/search/search.go`](../internal/search/search.go) and the tables are in [`lib/db/schema.ts`](../lib/db/schema.ts).

**Version:** 0.1  
**Status:** Original plan, superseded  
**Constraint:** Public landing page stays minimal black; authenticated product lives under `/dashboard` (and related routes).

---

## 1. Product vision

A production-grade job portal where **admins** publish and manage openings for a hiring agency, and **job seekers (users)** discover roles, personalize results, and interact (save, apply, track). Search and listings are **ranked** using explicit filters, full-text relevance, **location**, **stated preferences**, and **behavioral signals** (search and view history)—not a generic keyword list.

---

## 2. Personas and roles

| Role | Identifier | Capabilities |
|------|------------|--------------|
| **Guest** | Unauthenticated | Black landing page, marketing copy, links to sign in / sign up only. No job data on landing (optional: “Browse jobs” redirects to login). |
| **User** | `role: user` | Profile, preferences, search, recommendations, job detail, save, apply, application status, notifications (in-app; email later). |
| **Admin** | `role: admin` | All user capabilities plus: CRUD jobs, moderation, view applications per job, agency settings, analytics overview, user management (optional phase 2). |

**RBAC model:** Single application; route groups and API handlers check session role. Admins are assigned in DB (`users.role`) or via bootstrap env (`INITIAL_ADMIN_EMAIL`). No separate admin app.

---

## 3. Feature inventory

### 3.1 Authentication and account

- Email + password sign up / sign in (production: bcrypt/argon2, rate limiting).
- Optional OAuth (Google/GitHub) — phase 2.
- Email verification — phase 2.
- Password reset — phase 2.
- Session: HTTP-only cookies, rotating tokens (e.g. Auth.js / NextAuth v5 or Lucia + DB sessions).
- MFA for admin — phase 3.

### 3.2 User (job seeker)

| Area | Features |
|------|----------|
| **Profile** | Name, headline, resume upload (object storage), skills (tags), years of experience, preferred locations, remote/hybrid/onsite, salary range (optional), work authorization (optional). |
| **Preferences** | Job types (full-time, contract), categories, notification toggles, “open to relocate”. |
| **Search** | Query box, filters (location radius, remote, employment type, category, salary band, posted date), sort (relevance, date, distance). |
| **Discovery** | Home feed: “Recommended for you”, “Near you”, “Based on recent searches”, “Similar to jobs you viewed”. |
| **Job detail** | Description (rich text), requirements, company/agency block, apply CTA, share link, report job (phase 2). |
| **Interactions** | Save / unsave, apply (with optional cover note + resume from profile), withdraw application. |
| **Applications** | List with status: `submitted`, `under_review`, `interview`, `offered`, `rejected`, `withdrawn`. |
| **History** | Implicit: search events, job views, saves (for ranking); explicit: clear recent searches (privacy). |

### 3.3 Admin (hiring agency)

| Area | Features |
|------|----------|
| **Jobs** | Create, edit, duplicate, publish/unpublish, close, archive, soft-delete. Fields: title, slug, description, requirements, location (city, region, country, lat/lng), work mode, employment type, category/tags, salary min/max/currency, application deadline, external apply URL (optional). |
| **Applications** | Per-job pipeline: list applicants, change status, internal notes (admin-only). |
| **Dashboard** | Counts: open jobs, applications today/week, top viewed jobs. |
| **Settings** | Agency name, logo, default location for new jobs. |
| **Audit** | `job_status_changes`, `admin_actions` log (who changed what). |

### 3.4 Cross-cutting

- **Notifications:** In-app inbox; email via queue (phase 2).
- **SEO:** Job detail pages public only if product decision allows “public job URLs without login” — **default for v1:** job browse requires login; public SEO in phase 2 with `published` jobs at `/jobs/[slug]`.
- **Accessibility:** WCAG 2.1 AA targets for dashboard.
- **i18n:** English first; schema ready for `locale` on jobs.

---

## 4. User flows

### 4.1 Guest → user

```mermaid
flowchart LR
  Landing["Landing (black)"] --> SignUp["Sign up"]
  Landing --> SignIn["Sign in"]
  SignUp --> VerifyProfile["Complete profile wizard"]
  VerifyProfile --> UserHome["Dashboard /jobs"]
  SignIn --> UserHome
```

1. Guest hits `/` — black landing, CTA “Sign in” / “Get started”.
2. Sign up → minimal fields → redirect to profile wizard (location + preferences skippable but encouraged).
3. Sign in → `/dashboard` or last intended URL.

### 4.2 Job discovery (user)

```mermaid
flowchart TD
  Home["Dashboard home"] --> Rec["Recommended feed"]
  Home --> Search["Search /jobs"]
  Search --> Results["Ranked results"]
  Results --> Detail["Job detail"]
  Detail --> Apply["Apply"]
  Detail --> Save["Save"]
  Apply --> Apps["My applications"]
  Rec --> Detail
```

1. **Home:** Blended ranked lists (see §5).
2. **Search:** User enters query + filters → results ranked by §5.2 → each click logs `job_view` and updates preference signals.
3. **Apply:** Creates `application` row, notifies admin, idempotent per user+job.

### 4.3 Admin job lifecycle

```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> published: publish
  published --> closed: close / fill
  published --> draft: unpublish
  closed --> archived
  draft --> archived: delete
```

1. Admin creates job (draft) → preview → publish.
2. Users see only `published` and `application_deadline >= now` (or no deadline).
3. Admin reviews applications → updates status → optional notification to user.

### 4.4 Authorization matrix (API / pages)

| Resource | Guest | User | Admin |
|----------|-------|------|-------|
| `/` landing | R | R | R |
| `/dashboard/**` | — | R | R |
| `/dashboard/admin/**` | — | — | R |
| `GET /api/jobs` (published) | — | R | R |
| `POST /api/jobs` | — | — | R |
| `PATCH /api/jobs/:id` | — | — | R |
| `POST /api/applications` | — | R (own) | R (read all) |
| User profile | — | R/W own | — |

---

## 5. Search and job display algorithms

Design goals: **fast** (&lt;200ms p95 for typical queries at moderate scale), **explainable** ranking, **privacy-aware** (history used only for that user), graceful cold start.

### 5.1 Data signals

| Signal | Source | Use |
|--------|--------|-----|
| Text relevance | Job `search_tsv` + trigram | Query matching |
| Freshness | `published_at` | Tie-breaker / mild boost |
| Location | Job lat/lng + user profile/preferences | Distance score |
| Preferences | User `preferred_categories`, `work_modes`, salary | Hard filters + soft boosts |
| Search history | `search_events` (query, filters, timestamp) | Query expansion, category affinity |
| View / save history | `job_views`, `saved_jobs` | Collaborative-lite + similarity |
| Application history | Past applies | Down-rank duplicate; boost similar unfilled roles |

### 5.2 Search pipeline (authenticated browse)

**Stage A — Eligibility (SQL, indexed)**

- `status = published`
- Deadline not passed (if set)
- User-selected hard filters: work mode, employment type, category, salary overlap, “remote only”, country/region

**Stage B — Retrieval (hybrid, top K per channel, K ≈ 100)**

1. **Lexical (PostgreSQL):**  
   - `websearch_to_tsquery('english', q)` against weighted `tsvector` (title A, tags B, company/agency C, location D, description E).  
   - `pg_trgm` on title and agency name for typos (threshold + cap so short queries don’t match everything).

2. **Location retrieval:**  
   - If user has `lat/lng` (profile or IP-derived guess with consent): jobs within radius R (default 50 km, expandable) using PostGIS `ST_DWithin`, or bounding-box prefilter + haversine in SQL.

3. **Preference retrieval:**  
   - Jobs matching top categories from profile + inferred from last 30 days of searches/views (no query text required): return recent published jobs in those categories.

**Stage C — Fusion ranking**

Use **weighted reciprocal rank fusion (RRF)** across channels that returned the job:

```
RRF(job) = Σ_channel  w_channel / (k + rank_channel(job))    with k = 60
```

Default weights (tunable via config):

| Channel | Weight | Notes |
|---------|--------|-------|
| Lexical | 1.0 | Only when user typed a query |
| Location | 0.7 | Stronger when filter “near me” on |
| Preference | 0.5 | Always for personalized feeds |
| Behavioral | 0.4 | Similar-to-viewed (§5.4) |

**Stage D — Personalization overlay (per user)**

Add bounded boosts (sum capped at +0.25 to normalized score):

- **Category affinity:** +0.08 × normalized count from searches/views in that category (30-day window).
- **Distance:** +0.10 × (1 - min(distance/R, 1)) when user location known.
- **Preference match:** +0.05 each for work mode match, salary overlap, employment type match (max 0.15).
- **Freshness:** +0.05 if published within 7 days.

**Stage E — Tie-breakers**

`final_score DESC`, then `published_at DESC`, then `id`.

Empty query + no filters → **browse mode:** preference + location + freshness (no lexical channel).

### 5.3 Search history influence

On each search execution:

1. Persist `search_events` (`user_id`, `query`, `filters_json`, `result_count`, `created_at`).
2. **Query suggestions (UI):** Last 10 distinct queries for user.
3. **Affinity model (lightweight, no ML v1):**  
   - Extract tokens from queries (stopword-stripped) → increment `user_term_affinity[term]`.  
   - Extract categories from clicked results in session → increment `user_category_affinity`.  
4. **Soft query expansion (optional, behind flag):** For retrieval only, OR-in top 3 affinity terms if original query &lt; 4 characters or zero lexical hits.

### 5.4 “Jobs you might like” (no search query)

1. **Content similarity:** Jobs sharing tags/categories with last N viewed jobs (Jaccard on tag sets), exclude already applied/closed.
2. **Popular in your area:** Published jobs in user’s metro with high view count (7-day)—diversity cap: max 2 per category in top 10.
3. **Cold start:** Profile preferences + geo + globally recent published jobs.

### 5.5 Admin list / admin search

Admin job list uses simple SQL sort/filter (status, date)—no personalization. Optional admin FTS on title for internal search.

### 5.6 Future enhancements (documented, not v1)

- **Embeddings:** `pgvector` HNSW on job description chunks; fuse via RRF with lexical (for synonym-heavy queries).
- **Learn-to-rank:** Offline labels from applies/clicks.
- **A/B:** Experiment flags in Redis for weight tuning.

---

## 6. Database architecture

**Principle:** One **source of truth** (PostgreSQL). Add **Redis** and **object storage** only where they clearly win ops complexity.

### 6.1 Primary: PostgreSQL 16+

**Why:** ACID for applications and job state; mature FTS + `pg_trgm`; PostGIS for geo; optional `pgvector` later; Row Level Security if using Supabase/Neon patterns.

**Hosting (prod):** Managed Postgres (Neon, Supabase, RDS, or Crane/Fly Postgres). Connection pooling (PgBouncer / Neon pooler). Migrations via **Drizzle ORM** or **Prisma** (team preference: Drizzle for lighter SQL control on search functions).

**Extensions:**

- `pg_trgm`
- `postgis` (or `earthdistance` + `cube` for simpler deploys)
- `unaccent` (optional)
- `pgvector` (phase 2)

### 6.2 Redis (recommended for production)

**Why:** Session cache, rate limiting, hot job detail cache, optional search result cache (short TTL, key = hash of query+filters+user segment).

**Use cases:**

- Rate limit: login, apply, search (e.g. 60 searches/min/user).
- Cache: job detail by slug (invalidate on admin update).
- Pub/sub or BullMQ backing store for email jobs (phase 2).

**Not** the primary job store.

### 6.3 Object storage (S3-compatible)

Resume uploads, agency logos. Presigned PUT from API; virus scan hook (phase 2). Metadata in Postgres (`resumes` table).

### 6.4 Multi-database decision

| Store | Role |
|-------|------|
| PostgreSQL | Users, jobs, applications, events, FTS, geo |
| Redis | Cache, sessions optional, queues, rate limits |
| S3 | Binary files |

**Do not** split job/search into Elasticsearch for v1 unless scale demands it; Postgres hybrid search is sufficient to ~100k–500k published jobs with proper indexes.

### 6.5 Core schema (conceptual)

```
users (id, email, password_hash, role, created_at, ...)
user_profiles (user_id, display_name, lat, lng, city, country, ...)
user_preferences (user_id, work_modes[], categories[], salary_min, salary_max, ...)
jobs (id, slug, title, description, status, location*, lat, lng, tags[], salary*, published_at, search_tsv, ...)
applications (id, job_id, user_id, status, cover_note, resume_id, ...)
saved_jobs (user_id, job_id, created_at)
search_events (id, user_id, query, filters_json, created_at)
job_views (user_id, job_id, viewed_at)
agency_settings (singleton or org_id, ...)
admin_audit_log (...)
```

Indexes: GIN on `search_tsv`, GIN trigram on title, GiST on geography, btree on `(status, published_at)`, unique `(user_id, job_id)` on applications.

---

## 7. Application architecture (production-ready)

### 7.1 Stack (aligned with repo)

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 App Router, React 19 |
| Styling | Tailwind CSS 4 (dashboard; landing forced black) |
| API | Route Handlers + Server Actions where appropriate |
| Auth | Auth.js (NextAuth v5) with credentials + DB adapter, or Better Auth |
| ORM | Drizzle + `drizzle-kit` migrations |
| Validation | Zod |
| Email | Resend / Postmark (phase 2) |
| Observability | OpenTelemetry → vendor; structured logs (pino); Sentry for errors |
| CI | Lint, typecheck, `next build`, migration check, optional Playwright smoke |

### 7.2 Route structure

```
/                          → Black landing (unchanged aesthetic)
/login, /register          → Auth pages (minimal, can match landing tone)
/dashboard                 → User home (recommendations)
/dashboard/jobs            → Search + results
/dashboard/jobs/[slug]     → Job detail
/dashboard/applications    → User applications
/dashboard/profile         → Profile + preferences
/dashboard/saved           → Saved jobs
/dashboard/admin           → Admin overview
/dashboard/admin/jobs      → Job management
/dashboard/admin/jobs/new  → Create job
/dashboard/admin/jobs/[id] → Edit job
/dashboard/admin/applications → Pipeline
```

Middleware: protect `/dashboard/*`; redirect non-admin from `/dashboard/admin/*`.

### 7.3 Security

- HTTPS only; secure cookies; CSRF on mutations.
- Password hashing (argon2id).
- Input validation on all APIs; HTML sanitization for job descriptions.
- File upload: type/size limits; private buckets; no executable content.
- SQL injection: parameterized queries / ORM; search via defined SQL functions.
- RBAC on every mutating handler.
- Secrets via env (never commit); rotation documented.

### 7.4 Production readiness checklist

- [ ] Health endpoint `/api/health` (DB + Redis ping).
- [ ] Graceful degradation if Redis down (bypass cache, stricter DB rate limits).
- [ ] Database backups + PITR (provider-managed).
- [ ] Migration strategy: expand/contract for zero-downtime deploys.
- [ ] Environment matrix: `development`, `staging`, `production`.
- [ ] Feature flags for search expansion and vector search.
- [ ] GDPR-oriented: export/delete user data endpoints (phase 2).
- [ ] Load testing search RPC at expected QPS.

### 7.5 Deployment

- **App:** Vercel, Fly.io, or Docker on any cloud.
- **Postgres + Redis:** Managed services in same region as app.
- **Env vars:** `DATABASE_URL`, `REDIS_URL`, `AUTH_SECRET`, `S3_*`, `INITIAL_ADMIN_EMAIL`.

---

## 8. Implementation phases

| Phase | Deliverable |
|-------|-------------|
| **0** | This spec; landing black; auth skeleton |
| **1** | DB schema, admin job CRUD, publish flow |
| **2** | User search (FTS + filters), job detail, apply, save |
| **3** | Personalization (events, RRF feeds, location) |
| **4** | Admin applications pipeline, audit, dashboards |
| **5** | Redis cache, rate limits, observability, hardening |
| **6** | Email, public job SEO, OAuth (optional) |

---

## 9. Open product decisions (defaults chosen)

| Question | Default |
|----------|---------|
| Public job pages without login? | No for v1; all discovery behind auth |
| Agency multi-tenant? | Single agency v1; `agency_id` column reserved |
| External apply URL vs in-platform only? | Support both; in-platform preferred |
| Resume required to apply? | Configurable per job; default required |

---

## 10. Success metrics

- Time-to-first-apply for new user &lt; 5 minutes (with profile wizard).
- Search p95 latency &lt; 200ms at 10k published jobs.
- Admin publish-to-live &lt; 1 minute.
- Application status visible to user within same session after admin update.

---

*Next step:* Implement Phase 0–1 per this document unless stakeholders adjust §9 defaults.