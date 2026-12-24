# What is planned

The one list of everything still to build for AW-TEAM. What already works is in [BUILT.md](BUILT.md). Last revised on 24 December 2026.

It takes in the old release plan, the priorities set on 21 December, and every suggestion from the ChatGPT reviews of 23 and 24 December. Each suggestion was checked against the code. It is either built, or on this list, or under [Decided against](#decided-against).

**Keeping it true:** a new idea goes in this file and nowhere else. When something is built, its lines move from here to BUILT.md.

- [Build order](#build-order)
- [Small improvements](#small-improvements)
- [The items in detail](#the-items-in-detail)
- [Later](#later)
- [Before launch](#before-launch)
- [Decided against](#decided-against)
- [Where each suggestion went](#where-each-suggestion-went)

## Build order

| # | What | Why at this point | Size | Needs from outside |
| --- | --- | --- | --- | --- |
| 1 | [Email](#1-email) | Password reset is built and needs only the account. Items 8 and 12 need email too | Medium | An email service account and DNS records on the site's domain |
| 2 | [Database migrations](#2-database-migrations) | Most items below change the database | Small | Nothing |
| 3 | [Tests in the repository](#3-tests-in-the-repository) | So the next changes cannot quietly break applying, the pipeline or sign-in | Small | Nothing |
| 4 | [Backups, error reports and a security check](#4-backups-error-reports-and-a-security-check) | From launch day the database holds real people's details | Small | A hosting decision; an error-report service |
| 5 | [Delete my account, download my data](#5-delete-my-account-download-my-data) | Must exist before passports are stored (item 6) | Small | Nothing |
| 6 | [Document upload](#6-document-upload) | Top priority 1 | Medium | The Cloudflare R2 storage that photos use |
| 7 | [WhatsApp or SMS updates](#7-whatsapp-or-sms-updates) | Top priority 2 | Medium | A paid messaging provider, and its approval |
| 8 | [Recruiter tools](#8-recruiter-tools) | Top priority 3 | Large | Item 1 |
| 9 | [Languages](#9-languages) | Top priority 4 | Medium | A native speaker to review each translation |
| 10 | [Employer view](#10-employer-view) | Top priority 5 | Large | Updated privacy policy and terms |
| 11 | [More stages, up to hired](#11-more-stages-up-to-hired) | The employer view needs the stage "sent to the employer", so this can also go before item 10 | Medium | Nothing |
| 12 | [Interview reminders and feedback](#12-interview-reminders-and-feedback) | Completes the interviews that exist today | Small | Item 1 or 7 |
| 13 | [Fuller profile and better recommendations](#13-fuller-profile-and-better-recommendations) | Better matches for candidates, better search for recruiters | Medium | Nothing |
| 14 | [More job filters](#14-more-job-filters) | Worth more as the number of real jobs grows | Small | Nothing |
| 15 | [Safety centre](#15-safety-centre) | Extends the page "Check an offer" | Small | Facts checked against official sources |
| 16 | [Reports and visitor numbers](#16-reports-and-visitor-numbers) | Needs real data, and the stage "hired" of item 11 | Medium | Nothing |

Sizes are for one developer: small is a few days, medium is one to two weeks, large is several weeks.

Items 6 to 10 are the top priorities set on 21 December 2026, in the order they were given. Items 1 to 5 stand ahead of them because the five depend on them or should not go live without them. Items 11 to 16 come from the reviews; their order is a proposal.

## Small improvements

Each is a day or less, needs nothing from outside, and can be done at any time.

**Candidate**

- The show and hide eye on the "Change password" form of the profile page. Sign-in, registration and password reset have it.
- A small spinner on buttons while they work. Today only the words change, for example to "Saving…".
- A list of what is still missing from the profile, with how complete it is. Today Home only reminds people of a missing phone number, shifts or sectors.
- Recently viewed roles on Home. The views are already recorded.
- Counts on Home: applications sent, under review and at interview.
- A saved role that closes stays in the list, marked "Closed". Today it disappears.
- Save a role from its public page.
- A last look at the answers before an application is sent, and a half-filled application that is kept.
- A country-code picker for phone numbers.

**Jobs**

- Annual leave, as one more fact on a job.
- Transport and the closing date in the job lists, beside "Accommodation provided".
- "Check an offer" says when the details of a job last changed.

**Recruiter**

- A search box and filters inside a job's pipeline.
- "Waiting for you" on the Overview: applications that have not moved for some days.
- Who moved a person, shown in the history. It is recorded today and not shown.

**Site**

- Security headers, including a content security policy.
- A picture for the top of "Check an offer", and sharper files for the hero and the closing picture.

## The items in detail

### 1. Email

"Forgot your password?" is built and switched off. It needs a Resend account, the domain's DNS records, and `RESEND_API_KEY` and `EMAIL_FROM` in the environment.

**Candidate**
- Confirm the email address before the first application. A welcome email on registration.
- An email when an application is received, when its stage changes, when an interview is arranged or changed, and when a new role matches a job alert.
- A page of choices: which messages to get, and job alerts at once, daily or weekly. Every email has a link to stop them.
- A message when a saved role is about to close.

**Recruiter**
- An email for a new application, an employer enquiry or a reported offer, if wanted.
- Email templates that the recruiter can edit.

**Platform**
- One email service. Off wherever its key is missing, like the other optional features (`lib/features.ts`).
- A failed email is tried again, and what was sent is recorded.
- Changing or resetting a password signs out the other devices, which it does not do today.

### 2. Database migrations

Generate migration files from the schema, keep them in the repository and apply them on deploy. Today `npm run db:setup` is run by hand before a deployment, and `db:push` is safe only on an empty database. A first version is set aside in a git stash on the developer's computer.

### 3. Tests in the repository

- Move the browser suites used during development into the repository and run them on every change: the main journeys of a candidate and a recruiter, edge cases, phone widths, sign-in and sign-out, the public pages.
- Check the site on real phones and in Safari and Firefox. So far everything ran in Chrome.
- Go through the site by keyboard and with a screen reader against WCAG 2.2 AA. So far accessibility is measured with Lighthouse and by contrast checks.

### 4. Backups, error reports and a security check

- A daily database backup that has been restored once to prove it works.
- A service that reports errors from the live site, and a monitor that calls `/api/health`.
- If the site runs on more than one server, the sign-in limiter moves to a shared store.
- A security test of every route before launch, against the OWASP list.

### 5. Delete my account, download my data

**Candidate.** Download everything the portal holds about them. Delete the account, with a confirmation.

**Platform.** Deleting removes the profile, the applications and every stored file. Today a person asks for this in writing, as the privacy policy says.

### 6. Document upload

**Candidate**
- Upload a CV, a passport copy and certificates (PDF, JPEG or PNG). See what is on file, replace it, remove it.
- Never asked for at registration. The page says why a document is needed.

**Recruiter**
- Open a candidate's documents from their details. A role can ask for a document, and the card says when it is missing.
- Ask a candidate for something that is missing. The candidate gets a message and sees it on the application.
- Save a candidate's profile as a PDF.

**Public.** Attach a screenshot when reporting an offer. Today people send screenshots by email.

**Platform.** The same private storage as profile photos, served only through the app to the owner and to recruiters. Limits on type and size, and a virus scan. The privacy policy names the new documents and how long they are kept.

### 7. WhatsApp or SMS updates

**Candidate.** Choose to get updates on WhatsApp or by SMS: application received, stage changed, interview arranged, interview tomorrow, something is missing. Stop at any time; the portal inbox keeps working.

**Recruiter.** Nothing extra to do: the message goes out when the stage changes.

**Platform.** A messaging provider with its own keys, which is a paid service. Only to people who agreed, only about an application they made, and with no private details in the message. WhatsApp approves the business account and the wording of each message before anything can be sent, so apply early.

### 8. Recruiter tools

Four parts that can ship one at a time.

**All candidates in one place**
- Search every candidate by name, sector, shift, language, country, skills and years of experience, not only the applicants of one job.
- One page per candidate: profile, every application, notes and messages sent.
- Tags on a person. A warning when two accounts share a phone number.

**More than one recruiter**
- An admin invites a recruiter by email and can remove their access.
- Roles: candidate, recruiter, admin. A recruiter can be limited to the jobs assigned to them.
- If wanted, an admin approves a job before it is published.

**A record of who did what**
- Changes to jobs, stages, interviews and accounts, with the person and the time.

**Decisions**
- A must on a job, such as a licence: an application whose answer misses it is marked, so the recruiter sees it at once.
- A reason when someone is not selected, chosen from a list and private to the team.
- A reminder to the recruiter when an application has been left untouched for too long.

### 9. Languages

**Candidate.** Use the portal in English, Swahili or French. Job text stays in the language the recruiter wrote it in.

**Employer.** Arabic, with right-to-left layout, comes with the employer view.

**Platform.** A native speaker reviews each translation before it goes live.

### 10. Employer view

**Employer**
- Sign in by invitation and see only their own roles and the candidates put forward for them.
- Shortlist a candidate, ask for an interview, give feedback after it, and record the decision.
- Send a request for more staff, and follow how far each role is.
- A company profile.

**Recruiter**
- Choose who is put forward for a role. A message when the employer answers.
- Mark what was checked about an employer: the trade licence, the need for staff, the details of the job. A "verified" mark is public only after that check.

**Platform.** Today the employer is a line of text on each job. This item first makes employers records of their own. An employer cannot reach other employers' roles, recruiter notes, or candidates who were not put forward. The privacy policy and the terms must be updated first, because a third party will see candidates' details.

### 11. More stages, up to hired

- Add "Shortlisted" and "Sent to the employer" between "Under review" and "Interview", and "Hired" after "Offered".
- Say in a line what each stage means, what happens next and who acts.
- After the offer: documents checked, medical, visa and travel, so both sides see where things stand. No stage promises a visa or a job.
- Record the offer itself: employer, workplace, pay, start date, and the candidate's answer.
- Someone hired lowers the number of open positions on the job.

### 12. Interview reminders and feedback

- Offer two or three times and let the candidate choose one.
- A reminder to the candidate the day before, by email or WhatsApp.
- A short feedback form after the interview, the same for everyone, private to the team. Employers fill it in once item 10 exists.

### 13. Fuller profile and better recommendations

**Profile.** Previous employers and what the person did there, education and certificates, the job they want, preferred city, and when they can start.

**Recommendations.** Also use skills, experience, preferred city, expected pay and start date. Today the rule uses the sectors and shifts chosen, the roles viewed and how new a role is. Keep giving the reasons in words.

**Job alerts.** Also by city and by pay.

### 14. More job filters

On the public jobs page and in the portal: pay, type of contract, years of experience, and date posted. A "best match" order for a word search. Pages, or "show more", when the list gets long. On a phone the filters open in a panel.

### 15. Safety centre

Pages beside "Check an offer", in plain words and checked against official sources:

- how real recruitment for the UAE works, step by step
- how the work permit and the visa work, and who pays
- which documents may be asked for, when, and how to protect them
- how false agents work, and what never to pay

It must not read as legal advice.

### 16. Reports and visitor numbers

- **For AW-TEAM:** time from posting to offer, positions filled, applications by sector and country, reasons for not selecting, fees expected and paid.
- **For an employer:** the same for their own roles, once item 10 exists.
- **Visitors:** how many people open a job, register and apply. The privacy policy says today that there are no analytics cookies, so this needs a tool without cookies or a change of policy.
- **Speed on real phones,** measured from visits, not only in Lighthouse.

## Later

Ideas without a date.

- Messages between the candidate and the recruiter on an application.
- A short question to candidates about how the process went.
- Sign in with a phone number, once item 7 has a provider.
- A second sign-in step for recruiters, and "sign out other devices".
- A referral code.
- Pages for a country or an industry, such as "Hotel jobs in Dubai", once there is enough real content and the site is open to search engines.

## Before launch

Nothing here needs building. The technical steps are in the [README](../README.md#before-launch).

**From the business**

- The real legal name, licence, address, email, phone number and social links. Samples stand in for them in `lib/business.ts`.
- Agreement with the recruitment policy as written: candidates never pay; the employer pays for the permit, the visa and the medical test.
- A lawyer's review of the privacy policy, the terms and the recruitment policy. Ask also whether registration needs a box to tick for consent; today a line of text says it.
- A decision on the name shown: AW-TEAM or Afrikan Warriors.
- Real photographs of the team and of people at work.
- The first real roles, and each employer's agreement to be named.

**From the developer**

- Remove the demo jobs, people and accounts from the live database. They were put there on purpose, for the client to look at. The demo recruiter's password is printed in the README and the client guide.
- A real `AUTH_SECRET`, and the recruiter's own email address in `INITIAL_ADMIN_EMAIL`, registered before anyone else can reach the site.
- The Resend values for email, and the storage values if photos are wanted.
- `NEXT_PUBLIC_SITE_URL`, if the site gets its own domain.
- `SITE_INDEXING=on` when the site may be found. Then test a job page with Google's Rich Results test.

## Decided against

| Suggestion | Why not |
| --- | --- |
| Navy and gold colours; Manrope, Jakarta or Inter for headlines | The owner keeps the present colours and type (24 December) |
| Match percentages, such as "88% match" | A number claims more than the rule knows. The reasons are given in words |
| A "verified employer" badge now | Nothing has been verified. It comes with item 10, after a real check |
| Country and phone number on the registration form | Registration stays at three fields. The profile asks for them next |
| Another redesign of the hero, the landing page or the sign-in pages | Done on 21 to 23 December |
| A 3D globe, long pinned scroll scenes, more animation | Slower on phones, and they add nothing to the message |
| Pop-up messages after saving | The confirmation stands beside what was changed, where it is read |
| A time zone to choose for each interview | Recruiters type Dubai time and both sides see both times. Look again when there is a new destination |
| Job references with a country, a year and a counter (`AWT-UAE-2026-00124`) | `AWT-` and eight characters does the same without a counter to keep |
| Same-day interviews, paid trial shifts, walk-in applications, QR posters, ranking by distance from home, offering shifts first to people who came before | Written for local shift work, not recruitment across borders |
| Same-day pay, GPS clock-in, a marketplace of shifts, AI voice screening | Outside what AW-TEAM does |

## Where each suggestion went

The original texts were removed on 24 December 2026, once everything in them had a place here or in BUILT.md.

**Product suggestions, 24 December**

| Part | Built | Still to do |
| --- | --- | --- |
| Visual design, photographs, landing page | Yes, in the present colours | Real photographs: [Before launch](#before-launch) |
| Job cards | Pay, place, type, accommodation, "no experience needed" | [Small improvements](#small-improvements), 14 |
| Candidate dashboard | Home, applications, saved roles, recommendations, inbox | [Small improvements](#small-improvements) |
| Application timeline | Stages, history, messages | 11 |
| Candidate profile | Contact, skills, languages, experience, expected pay, shifts | 13, 6 |
| Saved jobs and alerts | In the portal | 1, 13, [Small improvements](#small-improvements) |
| Recommendations | With reasons | 13 |
| Applying | Employer's questions, one application per role, confirmation | [Small improvements](#small-improvements) |
| Job details and search | Provided, not provided or not confirmed; reference; sharing; filters that can be removed | 14, [Small improvements](#small-improvements) |
| Recruiter dashboard, candidates and pipeline | Overview, board, list, notes, CSV | 8, 11, 16, [Small improvements](#small-improvements) |
| Employer portal | Enquiry form and its inbox | 10 |
| Communication | Inbox, message with a stage change | 1, 7, 8, [Later](#later) |
| Checking a job, reporting an offer | Yes | 6 (attachments), 15 |
| Verified employers | No | 10 |
| Sign-in and registration | Show and hide password, strength, clear errors, return to the job | 1, [Small improvements](#small-improvements) |
| Interviews | Arrange, change, cancel, confirm, ask for another time | 12 |
| Security | Roles checked on the server, limits on attempts, private photos | 4, 6, 8, [Small improvements](#small-improvements) |
| Speed, accessibility, search engines | Measured; search engines are off until launch | 3, 16, [Later](#later) |
| Languages | No | 9 |

**Website audit and quality brief, 23 December**

Public job pages, the employers page and its form, password reset, the recruitment policy, one hero photograph, the map, the industry pictures and the three states of the jobs page are built. Email confirmation is item 1, secure uploads are item 6, approval of jobs before publishing is item 8, and the pages for countries and industries are under [Later](#later).

**Early research on hiring platforms, 14 December**

It covered shift work in the United States. What fits AW-TEAM is built: pay and hours on every job, a short application on a phone, a stage and a history for every application, and closed jobs that say so. Answering faster, musts on a job and a choice of interview times are in items 8 and 12 and in [Small improvements](#small-improvements). The rest is under [Decided against](#decided-against).
