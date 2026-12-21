# Release plan

Most roles are hospitality, driving and delivery, and site work: kitchen, service, housekeeping, events, warehouse, cleaning, and facilities. People apply on a phone. Pay is hourly or weekly. The fit is the shift, the site, and a start this week.

A scan of Indeed, Snagajob, JobGet, Poached, Culinary Agents, Indeed Flex, Instawork, Wonolo, Qwick, Harri, Seasoned, and 7shifts, plus Reddit threads from 2022–2026, is written up in [reports/Frontline hiring platform gaps.md](../reports/Frontline%20hiring%20platform%20gaps.md). The essentials that came out of it:

- The post shows the hourly rate, days, clock times, weekly hours, and the site. “Flexible” is not a schedule.
- One short phone application lands in the placer’s queue. A walk-in is written into that same queue.
- A few checks before anyone travels: can they work those shifts, can they start on the posted date, and, for driving, the published license and violation rule.
- A text within about an hour offers two or three slots. The interview is the same day or the next. No confirm, no held slot. The morning-of text names the address, who to ask for, and parking.
- The post exists only while there is a live order. Silence is a “no current order,” not a vanished application.
- The offer repeats the rate and the hours from the post. A different number is a new post.
- A hospitality trial is paid, scheduled, and agreed. It is not a same-day cover shift.

This portal does not add same-day pay, GPS clock-in, a public shift marketplace, AI voice screening, or a QR code that opens a generic careers page. Those belong to payroll apps and multi-employer gig boards.

Release 1 is shipped. The seeded catalog is still office-shaped. Release 3 replaces that shape. Releases 2–18 finish the agency.

The living checklist is [FEATURES.md](FEATURES.md).

## Release 1 — Hiring desk (shipped)

Candidates search, see why a job matched, save searches, apply with screening answers, and track status. Admins edit, duplicate, preview, and run a kanban board with private notes and a CSV export.

The public URL is the AW-TEAM marketing site. Featured shift jobs and admin editing of that page are still Release 2.

## Release 2 — Public landing

**Visitor.** A dark page on `/` aimed at people looking for shift work and at hotels, restaurants, fleets, and venues that need a crew. Three doors: hospitality, driving, site work. Featured roles show hourly pay, shift, and neighborhood. Applying still asks for an account, and the form is short.

**Admin.** Edit the headline, the three doors, and which jobs are featured.

**Platform.** Featured jobs are published roles only. Match reasons stay inside the dashboard.

## Release 3 — The job itself

This is the catalog these roles actually need.

**Candidate.** A job shows site address, hourly or weekly pay, tips, meals, transport, or lodging when offered, shift (morning, afternoon, night, weekend, split), hours per week, how many people are needed, and whether it starts this week. Experience can be “none needed.” Driving roles show license class and whether the vehicle is yours, a company van, or a bike. A duty line can say standing, lifting, or nights. Apply asks for name, phone, neighborhood, and which shifts you can work. A resume is optional.

**Admin.** Create a job in one of those families: kitchen, front of house, housekeeping, events, driving, warehouse, cleaning. Set headcount, pay unit, shift, start window, license, and tickets. Mark “hiring this week.” Duplicate a role onto another site.

**Platform.** Search can filter by family, shift, pay unit, license, and “starts this week.” Distance uses the site address. Annual-salary fields stay available and stop being the default.

## Release 4 — Phone account

**Candidate.** Sign up with a phone number. SMS code for password reset. Profile holds shifts you can work, languages you speak, neighborhood, and photos of tickets (license, food handler, forklift, alcohol service). Those photos are visible to the agency only. Resume upload stays optional. Download or delete your data.

**Admin.** See tickets on the board card. Missing ticket for a required license is called out on the card.

**Platform.** Rate limits on login, SMS, search, and apply. SMS is for codes and for messages the person opted into.

## Release 5 — Floor recruiting

**Candidate.** A text offers two or three times the same day or the next day. Confirming holds the slot. The morning-of text names the address, who to ask for, and parking. A paid trial shows the hours and the rate before they agree. A walk-in is the same application, marked arrived.

**Admin.** Open times the candidate can book. Drop an unconfirmed name off the calendar. Templates for server, line cook, housekeeper, delivery driver, and warehouse associate. A venue QR opens that site’s live order only, and marks the person arrived. When the order closes, the post and the QR stop.

**Platform.** A failed shift or license check sends a notice and never holds a slot. Headcount falls as people are marked hired.

## Release 6 — Jobs near me

**Candidate.** Public job pages and share links. Filters that matter here: distance, shift, hourly pay, license, family, and posted date. A saved search can be “night kitchen within 10 km.” Digest by SMS or email.

**Admin.** Mark a job public. Preview it. “Hiring this week” expires with the deadline.

**Platform.** Expired and filled jobs leave search. Public pages show pay, shift, and site. They omit personal match reasons.

## Release 7 — Who sees the job first

**Candidate.** The list leads with roles you can reach, on shifts you said you can work, where you hold the ticket the job asks for, and that start when you can start. Reasons say that in plain words: “2 km away,” “night shift,” “food handler,” “starts this week.”

**Admin.** Funnel per job and per site: views, applies, trials, hires. Source: search, QR, share link, or a friend.

**Platform.** Ranking stays in Go. Keyword match remains. Commute, shift, ticket, and start window outrank a clever text match.

## Release 8 — Team and referrals

**Candidate.** Optional “a friend referred me” code. Google sign-in is already available. Phone remains the main login once Release 4 ships.

**Admin.** Invite a recruiter. See referral source on the card. Admin sign-in can require a second factor.

**Platform.** Roles are candidate, recruiter, and admin. One agency.

## Release 9 — Talent pool

**Candidate.** One profile across every application and every site.

**Recruiter.** Search people by family, ticket, shift, language, radius, and last active date. Tag a person “reliable on weekends.” Put someone who already works banquet shifts onto a new event without a second account. Flag a duplicate phone number.

**Platform.** Pool search is a Go query. Deleted accounts leave the pool.

## Release 10 — Clients and sites

Clients are hotels, restaurant groups, fleets, venues, and warehouses. A client has many sites.

**Candidate.** The job names the site. The brand shows when the agency allows it. A confidential opening hides the brand and still shows the neighborhood.

**Recruiter.** Client, sites, and a site contact. Attach a job to a site. Filter the board by client, site, and shift.

**Platform.** A client with open jobs cannot be deleted. Past applications keep the site name from the day of apply.

## Release 11 — Texts and short threads

**Candidate.** SMS when a trial is set, when they are not selected, and when they are hired, if they opted in. A short thread on the application for “what time should I arrive?”

**Recruiter.** Templates for those three messages, plus a free reply in the thread. No bulk blast to people who never applied.

**Platform.** SMS and the thread are tied to an existing application. Opt-out stops SMS and leaves the in-app thread.

## Release 12 — You’re hired

**Candidate.** The offer is a start: site, shift, hourly or weekly pay, meals or transport if included, start date, and accept or decline.

**Recruiter.** Send that offer. On accept, record a placement against the site and drop the open headcount. A trial that does not continue is a status, not a deleted application.

**Platform.** One active offer per application. The placement is the agency’s record. It does not move money.

## Release 13 — Site manager portal

**Site contact.** A login for the hotel or fleet manager. They see only their sites, the shortlist a recruiter shared, and can mark yes, no, or later. They do not see other clients, recruiter notes, or the whole pool.

**Recruiter.** Build the shortlist. Read the manager’s mark on the card.

**Platform.** Site contacts cannot call recruiter or candidate APIs. Shortlist links expire.

## Release 14 — Fill the roster

**Recruiter.** Report by site and shift: seats open, applied, in trial, hired, and days from post to first hire. Fees expected from placements.

**Admin.** Fee terms per client, percentage or flat per hire. Mark a fee invoiced or paid. Export placements.

**Platform.** Reports read placements and status events. They are not an accounting system.

## Release 15 — Map, posters, and the careers list

**Visitor.** A map and a list of public jobs, filterable by family and shift, on top of the Release 2 page. Each job has a stable URL.

**Candidate.** Apply from the map pin. The same tracker follows.

**Recruiter.** Printable QR poster for a site. Packet export for a partner board: title, pay, shift, neighborhood, apply link.

**Platform.** Sitemap lists public jobs only. Confidential jobs never appear. Filled headcount removes the pin.

## Release 16 — Who gets the next call

When a seat no-shows, the next offer goes to someone who has already shown up for this agency.

**Candidate.** They get a text for a real, paid, scheduled shift. There is no public board of other companies’ shifts, and no star rating.

**Recruiter.** See an internal order of people who showed for a trial or a start. Offer the open seat to them first. Everyone else stays in the pool.

**Platform.** Show history is private to the agency. It is not a badge the person carries to another employer.

## Release 17 — Language and crew rollouts

**Candidate.** The phone UI can run in the languages the agency turns on. Job text stays in the language the recruiter wrote, with an optional second language on the same job.

**Recruiter.** Open the same role across several sites in one action (a new hotel floor, a new delivery zone). Each site keeps its own headcount, address, and QR code.

**Platform.** UI language does not change ranking. A rollout creates real jobs, so closing one site does not close the others.

## Release 18 — Trust and operations

**Candidate.** Consent at apply, and a plain notice of how long an application and ticket photo are kept.

**Admin.** Roles: recruiter, lead, finance (fees only), and site contact. Sign out other sessions. Health check covers the database, search, and SMS. Logs omit ticket photos, phone numbers, and note bodies.

**Platform.** Audit covers shortlists, offers, fees, and role changes. Tests cover short apply, trial shift, hire, headcount, and a site-manager shortlist.
