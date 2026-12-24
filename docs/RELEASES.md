# Release plan

AW-TEAM places people from African countries in workforce roles in the United Arab Emirates: hotels, restaurants, housekeeping, logistics, construction and facilities. Candidates apply from another country, mostly on a phone, for a contract abroad. The steps are a profile, an application, screening, an interview, an offer, and then the formalities of moving.

Release 1 is built. What it does is listed line by line in [FEATURES.md](FEATURES.md). This file says what comes next and in what order. Last revised on 24 December 2026.

## The build order

| # | What | Why at this point | Size | Needs from outside |
| --- | --- | --- | --- | --- |
| 1 | [Email: address check, status emails](#1-email) | Password reset is built and needs only the account. Item 8 also needs email | Medium | An email service account and DNS records on the site's domain |
| 2 | [Database migrations](#2-database-migrations) | Every item from 6 on changes the database. The present way of changing it is safe only while it is empty | Small | Nothing |
| 3 | [Tests in the repository](#3-tests-in-the-repository) | So the next changes cannot quietly break applying, the pipeline or sign-in | Small | Nothing |
| 4 | [Backups and error reports](#4-backups-and-error-reports) | From launch day the database holds real people's details | Small | A hosting decision; an error-report service |
| 5 | [Delete my account, download my data](#5-delete-my-account-download-my-data) | Must exist before passports are stored (item 6) | Small | Nothing |
| 6 | [Document upload](#6-document-upload) | Top priority 1 | Medium | The Cloudflare R2 storage that photos use |
| 7 | [WhatsApp or SMS updates](#7-whatsapp-or-sms-updates) | Top priority 2 | Medium | A paid messaging provider, and its approval |
| 8 | [Recruiter tools](#8-recruiter-tools) | Top priority 3 | Medium | Item 1 |
| 9 | [Languages](#9-languages) | Top priority 4 | Medium | A native speaker to review each translation |
| 10 | [Employer view](#10-employer-view) | Top priority 5 | Large | Updated privacy policy and terms |

Sizes are estimates for one developer: small is a few days, medium is one to two weeks, large is several weeks.

Items 6 to 10 are the top-priority list set on 21 December 2026, in the order it was given. Items 1 to 5 are placed ahead of them because the five depend on them or should not go live without them. Four of those take a few days each; only email is larger.

## Before launch: settings and content

Nothing here needs building. The technical steps are in the [README](../README.md#before-launch).

- **From the business:** the real legal name, licence, address, email, phone number and social links, which replace the samples in `lib/business.ts`; agreement with the recruitment policy as written (candidates never pay; the employer pays for the permit, the visa and the medical test); a lawyer's review of the privacy policy, the terms and the recruitment policy; a decision on the name shown (AW-TEAM or Afrikan Warriors); real photographs; the first real roles.
- **From the developer:** a real `AUTH_SECRET`; the recruiter's email address in `INITIAL_ADMIN_EMAIL`, registered before anyone else can reach the site; the storage values if photos are wanted; the site's address in `NEXT_PUBLIC_SITE_URL`, so that shared links show the right picture and title; `SITE_INDEXING=on` and `LANDING_JOBS=on` when the site may be found and holds real roles. The demo data is never loaded into the live database.

## Release 1 — The portal (built, December 2026)

The public site; candidate accounts; search with reasons, recommendations, saved roles and job alerts; applying with the employer's questions; a tracker and an inbox for each application; and for the recruiter an overview, job posting, a pipeline board and list, candidate details with private notes, a message to the candidate with a stage change, and CSV export. Works on a phone.

Two parts are built and switched off until their settings are added: Google sign-in and profile photos.

**Added on 23 December 2026**, after a review of the live site: public job pages with search, an employers page with an enquiry form and an inbox for it in the recruiter portal, password reset by email (off until an email account is connected), how to check that an offer is real, who acts in each step of the journey, and two new facts on a job: what the employer provides and how long the contract is.

**Redesigned the same day**: the landing page around one hero photograph and the East Africa to UAE route, the employers page, a recruitment policy page, more filters on the jobs page, and a clear message when jobs cannot be loaded. The findings, measurements and open decisions are in [`QUALITY-REPORT.md`](QUALITY-REPORT.md).

**Added on 24 December 2026**: a page where anyone can check an offer made in AW-TEAM's name and report a false one, with an inbox for the reports; what comes with each job, item by item; a reference on every job; sharing on WhatsApp; an accommodation filter; and interviews with their own date, time and place, which the candidate confirms.

## Release 1.1 — Launch readiness

### 1. Email

**Built.** "Forgot your password?" sends a link that sets a new one. It works once, for 30 minutes. It needs a Resend account, the domain's DNS records, and `RESEND_API_KEY` and `EMAIL_FROM` in the environment.

**Candidate.** A new account confirms its email address before it can apply. A stage change sends an email as well as the inbox message, unless the person turned that off.

**Recruiter.** An email when a new application or an employer enquiry arrives, if wanted.

**Platform.** One email service, with its key in the environment. Off wherever the key is missing, like the other optional features ([`lib/features.ts`](../lib/features.ts)). Changing or resetting a password signs out the other devices, which it does not do today.

### 2. Database migrations

**Platform.** Generate migration files from the schema (`npm run db:generate`), keep them in the repository and apply them on deploy (`npm run db:migrate`). `db:push` stops being part of setup: on a database with data it can offer to empty a table.

### 3. Tests in the repository

**Platform.** Move the browser suites used during development into the repository: one walks the main journeys as a candidate and as a recruiter, one covers edge cases and phone widths, and one checks sign-in, sign-out and what is left on the page for the next person on a shared computer. Run them on every change before it is deployed.

### 4. Backups and error reports

**Platform.** A daily database backup that has been restored once to prove it works. A service that reports errors from the live site. A monitor that calls `/api/health`. If the site runs on more than one server, the sign-in limiter moves to a shared store.

### 5. Delete my account, download my data

**Candidate.** Download everything the portal holds about them. Delete the account, with a confirmation.

**Platform.** Deleting removes the profile, the applications and every stored file. Today a person asks for this in writing, as the privacy policy says.

## Release 2 — Top priority

### 6. Document upload

CV, passport copy and certificates, reusing the photo storage. This is the feature recruiters will ask for first.

**Candidate.** Upload a CV, a passport copy and certificates from the profile page (PDF, JPEG or PNG). See what is on file, replace a document, remove it.

**Recruiter.** Open a candidate's documents from the candidate drawer. A role can ask for a document, and the board card says when it is missing.

**Platform.** Files go to the same private storage as profile photos and are served only through the app, to the owner and to recruiters. The feature is off wherever storage is not configured. The privacy policy names the new documents and how long they are kept.

### 7. WhatsApp or SMS updates

Most candidates are on phones; a status message there will be read sooner than the portal inbox.

**Candidate.** Choose to get status updates on WhatsApp or by SMS: interview set, offer made, not selected. Opt out at any time; the portal inbox keeps working.

**Recruiter.** Nothing extra to do: the message goes out when the status changes on the board.

**Platform.** Needs a messaging provider, which is a paid service with its own keys (WhatsApp Business API or an SMS gateway). Off until those keys are set. Messages are tied to an existing application and sent only to people who opted in. WhatsApp asks for an approved business account and approved message wording before anything can be sent, so the application to WhatsApp should start early.

### 8. Recruiter tools

Search across all candidates, and more than one recruiter account with invitations. The third part of this item, interview date and place on the pipeline, is built.

**Recruiter.** Search every candidate by sector, shift, language, country and skills, not only the applicants of one job.

**Admin.** Invite another recruiter by email. Remove a recruiter's access.

**Platform.** Roles become candidate, recruiter and admin. Invitations go out through the email service of item 1. The two parts are independent and can ship one at a time. A reminder the day before an interview can follow once email or WhatsApp is connected.

### 9. Languages

Swahili and French for candidates; Arabic if employers get their own view.

**Candidate.** Use the portal in English, Swahili or French. Job text stays in the language the recruiter wrote it in.

**Platform.** Arabic, with right-to-left layout, is added together with the employer view below. The translations need a native speaker's review before they go live.

### 10. Employer view

A read-only page where an employer sees the candidates put forward for their roles.

**Employer.** Sign in and see only their own roles and the candidates a recruiter has put forward for them. Read-only.

**Recruiter.** Choose who is put forward for a role.

**Platform.** Today the employer is a line of text on each job. This item first makes employers records of their own, so a login can be tied to one. An employer account cannot reach other employers' roles, recruiter notes, or candidates who were not put forward. The privacy policy and the terms must be updated before this ships, because candidates' details become visible to a third party inside the portal.

## Later

Not scheduled. In rough order of value.

- **After the offer.** Stages for what follows an offer, such as documents checked, medical, visa and travel, so the candidate and the recruiter both see where things stand. The pipeline ends at "Offered" today. No stage would promise a visa or a job.
- **Offers and placements.** Record the offer itself (employer, site, pay, start date) and the answer. A placement lowers the number of open positions.
- **Reports.** Time from posting to offer, by employer and by sector. Placement fees expected and paid.
- **Sign in with a phone number.** Many candidates use a phone number more than an email address. Possible once the messaging provider of item 7 is in place.
- **A message thread on an application.** For questions such as "what time should I arrive?".
- **Candidate pool extras.** Tags on a person, a referral code, a warning for a duplicate phone number.
- **Recruiter security.** A second sign-in step, "sign out other devices", and a record of who changed what.

## Not planned

An earlier version of this plan was written for local shift work in the United States, where a person applies in the morning and starts the same week. These parts of it do not fit recruitment across borders and have been dropped: same-day interview slots and paid trial shifts, walk-in applications and QR posters at a venue, ranking roles by distance from the candidate's home, and offering an open shift first to people who turned up before.

The portal also does not add same-day pay, GPS clock-in, a public marketplace of shifts, or AI voice screening.
