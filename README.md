# AW-TEAM job portal

The public AW-TEAM site (see [Public site](#public-site)) and, behind sign-in, two portals in one app: the **candidate portal** and the **recruiter portal**. Next.js 16, PostgreSQL, JWT sessions, Go route handlers for search ranking, TanStack Query on the client.

| Document | What it is for |
|----------|----------------|
| [`docs/client-demo-guide/AW-TEAM-demo-guide.pdf`](docs/client-demo-guide/AW-TEAM-demo-guide.pdf) | The guide for the client: what the portal is, the test accounts, a ten-minute tour, every screen with a picture, what is not built yet. |
| [`docs/BUILT.md`](docs/BUILT.md) | What is built: every feature, live or switched off |
| [`docs/PLANNED.md`](docs/PLANNED.md) | What is planned: the one list of everything still to build, in order, and what the launch needs |
| [`docs/QUALITY-REPORT.md`](docs/QUALITY-REPORT.md) | How the site was tested and measured on 23 December 2026 |

## Test accounts

After `npm run db:seed` (see [Quick start](#quick-start)), sign in at [http://localhost:3000/login](http://localhost:3000/login). Every account uses the password **`password123`**.

| Portal | Email | What you will see |
|--------|-------|-------------------|
| **Recruiter** (admin) | `admin@agency.local` | Overview with the numbers and the latest applications, every job (published, draft, closed), the pipeline board and applicant table for each job, candidate details with notes, CSV export, posting and editing jobs |
| **Candidate**, full history | `seeker@example.com` (Amina Wanjiru) | Recommendations, 4 applications at different stages with timelines, 2 saved roles, 2 job alerts, inbox messages, a complete profile |
| **Candidate**, just registered | `newcomer@example.com` (Daniel Otieno) | The first-run experience: an empty profile, no applications, nothing saved |
| Candidate with an offer | `patrick.mukendi@example.com` | An application at the "offered" stage |
| Candidate, warehouse | `joseph.okello@example.com` | Logistics recommendations and applications |
| Candidate, no experience | `aisha.nakato@example.com` | A school leaver's profile and the roles marked "no experience needed" |
| Other candidates | `neema.mushi@example.com`, `jc.habimana@example.com`, `grace.achieng@example.com`, `emmanuel.ndayisenga@example.com`, `fatuma.hassan@example.com`, `samuel.mwangi@example.com` | Their own applications and profiles |

You can also register a new candidate at `/register` with any email address.

The recruiter account is the one whose email is in `INITIAL_ADMIN_EMAIL` (`admin@agency.local` unless you changed it). Only that email becomes a recruiter when it registers; everyone else is a candidate.

To go back to a clean demo at any time: `npm run db:seed -- --reset`. It removes every job, application, notification and job alert and the demo accounts, then builds the set again. Accounts you registered yourself are kept, without their applications.

Everything in the demo set is **fictional**: the employers, the roles, the people, the phone numbers. The jobs show on the public site only when `LANDING_JOBS=on` is set.

| What | Count |
|------|-------|
| Jobs | 23 (21 published, 1 draft, 1 closed) across six sectors, in Dubai and Abu Dhabi, paid in AED per month |
| Candidates | 10 with full profiles, from Kenya, Uganda, Tanzania, Rwanda, Burundi and DR Congo, plus 1 newcomer |
| Applications | 22, at every stage, with timelines, screening answers and recruiter notes |
| Interviews | 6, waiting for an answer, confirmed, or with another time asked for |
| Reported offers | 2 |

The seed is for local and demo databases. It refuses to run against a production or remote database unless `ALLOW_DEMO_SEED=yes` is set, because the accounts share a public password and `--reset` deletes data. Do not load it into the live site.

## Prerequisites

- Node.js 20+
- Docker (Postgres on host port **5433**)
- Go **1.24+** on `PATH`, or set `TURBOPACK_GO` to a Go binary (see `.env.example`). Search routes compile with `GOPROXY=off`, so dependencies live in `vendor/` and the npm scripts set `GOFLAGS=-mod=vendor`. After changing `go.mod`, run `go mod vendor`.

## Quick start

```bash
cp .env.example .env
# Edit AUTH_SECRET (32+ chars) if needed

docker compose up -d
npm install
npm run db:push    # creates the tables. For a NEW, EMPTY database only: see the warning below
npm run db:setup   # search indexes, and any columns added since the database was created
npm run db:seed    # demo data and the test accounts above

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Do not run `npm run db:push` on a database that already holds data.** On a populated database drizzle-kit can ask "Do you want to truncate users table?", and answering yes deletes every account. To bring an existing database up to date, run `npm run db:setup`, which only adds what is missing. Before launch, switch to generated migrations (`npm run db:generate`, then `npm run db:migrate`).

## What is in the portal

**Candidates** register (email and password, or Google), complete a profile with a photo and a description of their experience, search and filter roles, see recommended roles, save roles, set job alerts, apply (with the employer's screening questions), follow each application on a timeline that carries any message the recruiter wrote, confirm an interview or ask for another time, withdraw, and read status messages in the inbox. They can change their password from the profile page.

**Recruiters** see an overview, post and edit jobs (with pay, shift, headcount, closing date and up to 8 screening questions), publish or close them, move applicants through the pipeline on a board or in a table, read each candidate's profile and answers, keep internal notes, and export a job's applicants as CSV. They arrange interviews from a candidate's details, and the overview lists the next ones. They also see the enquiries employers send and the false offers people report from the website, and mark each one as it is dealt with. Changing the stage from a candidate's details asks for confirmation and takes an optional message to the candidate; dragging a card or using the stage menu in the table moves the person at once.

Rules worth knowing:

- A candidate applies once per role. After withdrawing they can apply again while the role is open.
- A role stops taking applications when it is closed or its closing date has passed.
- Only the candidate can withdraw. A recruiter cannot move a withdrawn application.
- Screening questions are locked once a role has applicants.
- Recruiters set interview times in Dubai time. Candidates see the time in Nairobi first, with Dubai beside it.
- Moving a person out of the interview stage removes their interview.
- A candidate can hold up to 20 job alerts, and each needs at least one filter.
- Sign-in is limited to 8 failed attempts per email and network address in 10 minutes, and registration to 40 new accounts per address an hour. The per-address limits need the host to forward the visitor's address (`x-forwarded-for` or `x-real-ip`); where it does not, only the per-email limit applies. The limiter lives in the memory of one server process; with several instances, move it to a shared store.
- If someone registered with a password and later signs in with Google using the same email, the Google sign-in takes over the account and the old password stops working. They can set a new one from the profile page.
- Signing in, registering and signing out each load a new page, and a portal or sign-in page that the browser's Back button brings back is loaded again. The framework otherwise keeps visited pages alive in the background, and on a shared computer the next person would find what the last one typed. If a session ends while a page is open, the next request sends the person to sign in and brings them back to that page. The code is in [`lib/auth/boundary.ts`](lib/auth/boundary.ts).
- Recommendations are a scoring rule in [`internal/search/search.go`](internal/search/search.go), not a trained model: tags shared with the roles a candidate viewed, their chosen sectors and shifts, and how recently a role was published.

### Optional features

Four features depend on environment values. While the values are missing the feature is switched off everywhere: its buttons are not shown and its routes refuse. The checks are in [`lib/features.ts`](lib/features.ts).

| Feature | Needs | Without it |
|---------|-------|------------|
| Google sign-in | `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` | No "Continue with Google" button on the sign-in and registration pages; people use email and password |
| Jobs on the public site | `LANDING_JOBS=on` | `/jobs` and the landing page invite people to register and list nothing |
| Password reset by email | `RESEND_API_KEY` and `EMAIL_FROM` (a [Resend](https://resend.com) account with the site's domain verified), and the site's address | The sign-in page tells people to write to the contact address |
| Profile photos | The four `R2_*` values (a private **Cloudflare R2** bucket; the free plan is enough), or `UPLOADS_DIR` for a folder on the server's disk | No photo section on the profile page; people are shown by their initials |

Set the values in `.env` (see `.env.example`) and restart the server.

Photos are cropped to a square in the browser, checked on the server (JPEG, PNG or WebP, up to 2 MB) and stored privately: they are served only through `/api/profile/photo/<user>` to the person themselves and to recruiters. To try photos while developing, set `UPLOADS_DIR=.uploads` (the folder is ignored by git). The code is in [`lib/storage`](lib/storage). The R2 path has not been run against a real bucket yet: test one upload after adding the keys.

### Search engines

The site is hidden from search engines until launch: every page carries a `noindex` tag and [`/robots.txt`](app/robots.ts) turns all crawlers away. To open it, set `SITE_INDEXING=on` and rebuild. The portal and the API stay closed to crawlers either way. The switch is `indexing` in [`lib/site.ts`](lib/site.ts).

### Legal pages

[`/privacy`](app/(legal)/privacy/page.tsx), [`/terms`](app/(legal)/terms/page.tsx) and [`/recruitment-policy`](app/(legal)/recruitment-policy/page.tsx) are **drafts**. They describe what the portal does today and have not been reviewed by a lawyer. The company's name, licence and address, the governing law, the minimum age, the providers and the time records are kept come from [`lib/business.ts`](lib/business.ts), where they are samples or drafts for now. Setting `reviewedByLawyer` to `true` there takes the "Draft" note off all three pages. The policies are also promises: recruiters have to work the way they say. The 404 and error pages are [`app/not-found.tsx`](app/not-found.tsx), [`app/error.tsx`](app/error.tsx), [`app/global-error.tsx`](app/global-error.tsx) and, inside the portal, [`app/dashboard/not-found.tsx`](app/dashboard/not-found.tsx) and [`app/dashboard/error.tsx`](app/dashboard/error.tsx).

### Portal design

The portal is white and neutral: a white sidebar that stays in place, a white heading band pinned at the top of each page, and content that scrolls under it on a near-white ground. The greys lean very slightly warm so that they sit with the charcoal and champagne of the public site; they are never beige. Primary buttons are ink; champagne is kept for small accents. On a phone the sidebar becomes a menu and every table restacks into rows (the "Tables that restack" part of the skin). The board and the list of a pipeline share one header, [`components/pipeline-header.tsx`](components/pipeline-header.tsx). While a page waits for its data it draws the same heading band with bars in place of the text (`PageHeaderSkeleton` in the shared pieces), so nothing jumps when the data arrives. Each page's name for the browser tab is set in a `layout.tsx` beside it, through [`lib/page-title.ts`](lib/page-title.ts). It uses Radix Themes components under one skin, [`components/portal/portal.css`](components/portal/portal.css), with the shared page pieces in [`components/portal/index.tsx`](components/portal/index.tsx) and the frame in [`components/dashboard-shell.tsx`](components/dashboard-shell.tsx). Forms and confirmations open in a side drawer: [`components/side-drawer.tsx`](components/side-drawer.tsx) and [`components/confirm-drawer.tsx`](components/confirm-drawer.tsx). Sign-in and registration share [`components/auth-frame.tsx`](components/auth-frame.tsx).

Validation limits are written once, in [`lib/forms/rules.ts`](lib/forms/rules.ts), and used by both the forms ([`lib/forms/schemas.ts`](lib/forms/schemas.ts)) and the API routes.

## Before launch

- Set a real `AUTH_SECRET` (the app refuses the `change-me…` value in production) and the real `INITIAL_ADMIN_EMAIL`, then register that account **before anyone else can reach the site**. Registration does not verify email addresses, so whoever registers that email first becomes the recruiter.
- Add the Cloudflare R2 values if profile photos are wanted. Without them the photo section stays hidden.
- Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` if Google sign-in is wanted, and test it once: it has not been run against real Google credentials. Without them the button stays hidden.
- Add `RESEND_API_KEY` and `EMAIL_FROM` for password reset emails, and test one: the flow has been run against a stand-in for Resend, not the real service. Without them, resets are handled by hand.
- Set `LANDING_JOBS=on` when the portal holds real roles. A published job, with its employer's name, is then public: check that each employer agrees to be named.
- Replace every `SAMPLE` value in [`lib/business.ts`](lib/business.ts): legal name, licence, address, email, phone and social links. Check the copy marked `DRAFT` in `lib/site.ts`, and have the legal pages reviewed.
- Set `NEXT_PUBLIC_SITE_URL` to the site's address and rebuild. Without it the picture and title shown when the link is shared point at `localhost`. On Vercel it can stay unset: the project's production domain is used.
- Set `SITE_INDEXING=on` when the site may be found.
- Do not seed the live database.
- When a version adds tables or columns, run `npm run db:setup` against the live database **before** deploying it. `/api/health` answers 503 while the database is behind the code.

## Architecture

| Layer | Tech |
|-------|------|
| UI | Next.js 16 App Router, Tailwind 4, Radix Themes in the portal |
| Client data | TanStack Query + [`lib/query-keys.ts`](lib/query-keys.ts) |
| Auth | JWT cookie `ha_session`, 7 days; [`proxy.ts`](proxy.ts) turns signed-out visitors away from `/dashboard` and the API, and every route handler checks the session (and the recruiter role) itself. [`lib/auth/boundary.ts`](lib/auth/boundary.ts) makes every move between signed out and signed in a full page load |
| CRUD APIs | TypeScript route handlers |
| Search / recommendations | **Go** [`app/api/search/jobs/route.go`](app/api/search/jobs/route.go), [`app/api/jobs/recommendations/route.go`](app/api/jobs/recommendations/route.go) |
| DB | PostgreSQL 16, Drizzle ORM |
| Files | [`lib/storage`](lib/storage): Cloudflare R2, or a folder named by `UPLOADS_DIR`. Off until one is configured |

## Scripts

- `npm run dev` — development (Turbopack + Go routes)
- `npm run build` — production build (requires Go for route compilation)
- `npm run lint` — ESLint
- `npm run db:push` — create the tables in a new, empty database
- `npm run db:setup` — search indexes and added columns; safe to run again
- `npm run db:seed` — demo data; add `-- --reset` to rebuild it

### Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org): `type: description`, or `type(scope): description`, in the present tense, starting in lower case and with no full stop. For example `fix(jobs): show pay on the job page`. The types are listed in [`git-conventional-commits.yaml`](git-conventional-commits.yaml), and a hook that `npm install` switches on refuses anything else. `npx git-conventional-commits changelog` writes a changelog from them.

There are no automated tests in the repository yet; that is item 3 of the build order in [`docs/PLANNED.md`](docs/PLANNED.md).

## Public site

The public pages live in the `(marketing)` route group and share their design tokens and fonts with the portal.

| Page | What it does |
|------|--------------|
| `/` | The landing page, with a job search and the newest roles |
| `/jobs` | Every open role, searched by word, industry and city, limited to roles that need no experience or come with accommodation, and ordered by date, pay or closing date. The choices are in the address, so a search can be shared |
| `/jobs/<slug>` | One role in full. "Apply now" goes to registration (or straight to the portal when signed in) and comes back to the role |
| `/check-an-offer` | Look up a job reference, the signs of a false offer, and a form to report one |
| `/employers` | What AW-TEAM offers an employer, how candidates are screened, who does what, and the enquiry form |
| `/recruitment-policy` | How AW-TEAM recruits, what it costs, who decides, and what is not promised. A draft, like the privacy policy and the terms |

The public pages read the jobs through a cache of about a minute, so a new or closed job can take that long to change there. If the jobs cannot be read, the pages say so and offer another try; they never show the fault as "no open roles". An enquiry is stored in `employer_enquiries`, appears under **Employer enquiries** in the recruiter portal, and sends the recruiter an inbox message. A reported offer does the same, in `offer_reports` and under **Reported offers**.

| What | Where |
|------|-------|
| Page and shell | [`app/(marketing)/page.tsx`](app/(marketing)/page.tsx), [`app/(marketing)/layout.tsx`](app/(marketing)/layout.tsx) |
| The business's own details: name, legal name, licence, address, email, phone, social links, policy facts | [`lib/business.ts`](lib/business.ts) |
| All copy, links and markets | [`lib/site.ts`](lib/site.ts) |
| Sections, in page order | [`components/sections`](components/sections): Hero, Proposition, About, Network, Industries, Opportunities, Paths, Process, Stories, Responsible, Faq, FinalCTA |
| Network map (looping routes) | [`components/sections/NetworkMap.tsx`](components/sections/NetworkMap.tsx); country shapes are generated by [`scripts/gen-network-map.py`](scripts/gen-network-map.py) |
| Jobs on the public pages | [`lib/jobs/public.ts`](lib/jobs/public.ts), [`components/jobs`](components/jobs). Off until `LANDING_JOBS=on` |
| Employers page and enquiry form | [`app/(marketing)/employers/page.tsx`](app/(marketing)/employers/page.tsx), [`components/employers/EnquiryForm.tsx`](components/employers/EnquiryForm.tsx), rules in [`lib/forms/enquiry.ts`](lib/forms/enquiry.ts) |
| Offer check and report form | [`app/(marketing)/check-an-offer/page.tsx`](app/(marketing)/check-an-offer/page.tsx), [`components/offers`](components/offers), rules in [`lib/forms/offer-report.ts`](lib/forms/offer-report.ts); references in [`lib/jobs/reference.ts`](lib/jobs/reference.ts) |
| What comes with a job | [`lib/jobs/provisions.ts`](lib/jobs/provisions.ts) |
| Photographs and alt text | [`lib/images.ts`](lib/images.ts), `public/images/` |
| Site icons | [`app/icon.svg`](app/icon.svg) and `app/favicon.ico` for the browser tab, `app/apple-icon.png` for a phone's home screen |
| Fonts | [`lib/fonts.ts`](lib/fonts.ts): Cormorant Garamond for display, Manrope for text and the portal |
| Design tokens (colours, type scale, motion) | the top of [`app/globals.css`](app/globals.css). Marketing tokens first, then the `dash-*` portal tokens |
| Portal chrome that reads those tokens | [`components/dashboard-shell.tsx`](components/dashboard-shell.tsx), [`components/auth-frame.tsx`](components/auth-frame.tsx), [`components/portal/portal.css`](components/portal/portal.css) |

The identity is "Midnight Editorial": charcoal grounds, porcelain type and a champagne accent on the public site; a neutral white portal that keeps champagne as its accent.

Before launch, replace the `SAMPLE` values in `lib/business.ts` and check the copy marked `DRAFT` in `lib/site.ts`. The pictures are AI-generated: replace them with real photographs when there are some, and never present the people in them as real candidates or staff. Candidate stories stay hidden until real ones are added to `stories` in `lib/site.ts`.
