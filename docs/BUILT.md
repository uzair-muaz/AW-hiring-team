# What is built

What the AW-TEAM site and portal do today. Every line was checked against the code on 24 December 2026.

- **Live**: in the app now.
- **Off**: built, and hidden until its settings are added.

Everything still to build is in [PLANNED.md](PLANNED.md). A click-by-click tour for the client is the [demo guide](client-demo-guide/AW-TEAM-demo-guide.pdf). How the site was tested and measured is in [QUALITY-REPORT.md](QUALITY-REPORT.md).

## Public website

| Feature | Status | Notes |
| --- | --- | --- |
| Landing page: hero, what AW-TEAM does, about, network map, six sectors, what a candidate pays (AED 0), job search and newest roles, the candidate and employer paths, the four-step process with who acts in each step, commitments, how to check an offer, questions and answers, contact | Live | All copy is in [`lib/site.ts`](../lib/site.ts). The company and contact details are samples, in [`lib/business.ts`](../lib/business.ts) |
| Menu | Live | "Candidates" and "Employers" open a panel with a mouse, a tap or the keyboard. The open page, or the landing section on screen, is underlined. Phones and tablets get a full-screen menu |
| Jobs page | Live with `LANDING_JOBS=on` | Every open role, searched by word, industry and city, with filters for roles that need no experience and roles with accommodation, and an order by date, pay or closing date. Each filter in use is shown and can be removed on its own. No account needed. A fault says "could not be loaded", never "no open roles" |
| A page for each job | Live with `LANDING_JOBS=on` | Pay, place, workplace, contract and its length, hours, shift, positions, dates, what the employer asks for. A detail that is missing is left out. A closed job keeps its page and says so |
| What comes with the job | Live | Accommodation, transport, meals, medical insurance, the flight to the UAE and the flight home on leave, each marked Provided, Not provided or Not confirmed |
| A reference on every job | Live | Such as `AWT-1A2B3C4D`, on the job page and in the candidate's application |
| Share a job | Live | Send on WhatsApp, copy the link, or the phone's own share menu |
| Check an offer | Live | `/check-an-offer`: look up a reference to see if the role is real and open, the signs of a false offer, and what to do after paying |
| Report an offer | Live | A form on the same page. No account and no name needed. Stored in the portal for the recruiter. Limited per network address, with a trap for automated senders |
| Apply from a public job page | Live | Leads to registration or sign-in and then back to that role |
| "New" and "Closing soon" labels | Live | From real dates: published in the last 7 days, closing in the next 7. "New" is left out of a list while most of its roles are new |
| Employers page | Live | Roles, where candidates come from, how screening works, who does what, employers' questions |
| Employer enquiry form | Live | Stored in the portal for the recruiter. Limited per network address, with a trap for automated senders |
| Links into the portal ("Create your profile", "Sign in") | Live | |
| Candidate stories | Off | The section appears when real stories are added to `stories` in `lib/site.ts`. None are invented |
| Privacy policy, terms and recruitment policy | Live, as drafts | Not reviewed by a lawyer. The company's details in them are samples |
| Hidden from search engines | Live | Every page says `noindex` and `/robots.txt` turns crawlers away, until `SITE_INDEXING=on` |
| Page-not-found and error pages | Live | |
| Sitemap, and job details in the form Google reads | Off | Both wait for `SITE_INDEXING=on` |
| Title and picture when a link is shared | Live | For the landing page and every job |
| Site icon | Live | "AW" drawn as one line on a dark tile, in the browser tab and on a phone's home screen, for the site and the portal |

## Accounts and sign-in

| Feature | Status | Notes |
| --- | --- | --- |
| Register with a name, an email address and a password | Live | Everyone who registers is a candidate |
| Show and hide the password, and how strong it is | Live | On sign-in, registration and password reset. The strength is shown where a new password is chosen |
| After registering | Live | The person goes to their profile, or back to the job they were applying for |
| The recruiter account | Live | The one email address named in `INITIAL_ADMIN_EMAIL` becomes the recruiter when it registers |
| Sign in and sign out | Live | A session lasts 7 days. Each is a full page load, so nothing one person typed is left on the page for the next person on a shared computer |
| A session that ends while a page is open | Live | The next request sends the person to the sign-in page and brings them back to the same page afterwards |
| Change the password from the profile page | Live | At least 8 characters |
| Limit on sign-in attempts and on new accounts | Live | 8 failed sign-ins per email and network address in 10 minutes; 40 new accounts per address an hour |
| Sign in with Google | Off | Needs `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` |
| Password reset by email | Off | Needs `RESEND_API_KEY` and `EMAIL_FROM`. The link works once, for 30 minutes. Until then the sign-in page tells people to write to the contact address |

## Candidate portal

| Feature | Status | Notes |
| --- | --- | --- |
| Home | Live | Recommended roles, the latest applications, a summary of the profile |
| Find jobs | Live | Search by word; filter by sector, by shift, and "only roles hiring this week" |
| Why a role is shown | Live | Short reasons on a result: "In a sector you chose", "Fits your night availability", "Title matches your search", "No experience required", "New this week" |
| Recommended roles | Live | Scored from the roles the person viewed, their chosen sectors and shifts, and how new a role is. Roles they applied for are left out. A scoring rule, not an AI model |
| Job page | Live | Pay, place, shift, hours, contract and its length, number of positions, apply-by date, licence, what the employer provides, requirements, similar roles |
| Save a role for later | Live | |
| Apply | Live | Opens in a side drawer: phone number, where the person lives, shifts they can work, the employer's questions, an optional note |
| Applications list | Live | Each application with its stage, the date applied and the last update |
| Interview | Live | The date, time, place or link, and instructions, with the time in Nairobi first and in Dubai beside it. The candidate confirms or asks for another time |
| Application tracker | Live | The stages, and a history with the newest entry first, including any message the recruiter wrote with a stage change. It checks for updates about once a minute |
| Withdraw an application | Live | Asks for confirmation |
| Saved jobs | Live | |
| Job alerts | Live | Save a search. When a matching role is published, a message arrives in the inbox. Up to 20 alerts |
| Inbox | Live | Stage changes, interviews and alert matches, with an unread count and "Mark all as read" |
| Profile | Live | About you, where you live, languages, skills, years of experience, sectors, shifts, expected monthly pay |
| Profile photo | Off | Needs file storage: the four `R2_*` values, or `UPLOADS_DIR` |

## Recruiter portal

| Feature | Status | Notes |
| --- | --- | --- |
| Overview | Live | Open positions, applications this week, people at interview, offers made; the next interviews; applications by stage; the latest applications; the busiest pipelines |
| Jobs & pipelines | Live | Every job, filtered by All, Published, Draft or Closed |
| Employer enquiries | Live | Every request sent from the website, with a status (new, in conversation, closed) and a button to answer by email |
| Reported offers | Live | Every report sent from the website, with those that mention money marked, and a status (new, checking, closed) |
| Post and edit a job | Live | In a side drawer: title, employer, sector, description, requirements, what comes with the job (six items, each provided, not provided or not confirmed), contract length, city, area, workplace, shift, hours a week, contract, positions, closing date, pay and currency, licence, "hiring this week", "no experience needed" |
| Questions for applicants | Live | Up to 8 per job. Locked once the job has applicants |
| Publish, close, reopen | Live | |
| Duplicate a job as a draft | Live | |
| Delete a job | Live | Asks for confirmation. Removes the job and every application to it |
| View a job as a candidate | Live | |
| Pipeline board | Live | Columns for Submitted, Under review, Interview, Offered and Not selected. Drag a card to move a person |
| Applicants as a list | Live | The same pipeline as a table, with a stage menu on each row. One switch moves between board and list |
| Candidate details | Live | In a side drawer: stage, contact details and background, experience, the candidate's note, answers, private notes |
| A message to the candidate with a stage change | Live | Changing the stage in a candidate's details asks for confirmation and takes an optional message. The candidate reads it in the history of their application. Dragging a card, or the stage menu in the list, moves the person at once without a message |
| Arrange an interview | Live | In a candidate's details: date and time in Dubai, video, phone or in person, the place or link, and instructions. It moves the person to the interview stage and tells them. The board shows the date and whether they confirmed. A new time asks for a new answer |
| Private recruiter notes | Live | Candidates never see them |
| Export a job's applicants as CSV | Live | Name, email, phone, where they live, stage, date applied, note, answers |
| Inbox | Live | A message for each new application, answer to an interview, employer enquiry and reported offer |
| Candidate view | Live | A recruiter can open the candidate pages from the sidebar |

## Rules the portal follows

- A candidate applies once per role. After withdrawing they can apply again while the role is open.
- A role stops taking applications when it is closed or its closing date has passed.
- Only the candidate can withdraw. A recruiter cannot move a withdrawn application.
- Moving a person to another stage writes the change to the history of their application, with the recruiter's message when there is one, and sends a notice to their inbox.
- An interview belongs to the interview stage. Moving the person to another stage removes it.
- No stage is a promise. The job page says that applying puts a person forward and that the employer makes the selection.

## Platform

| Feature | Status | Notes |
| --- | --- | --- |
| Phone, tablet and desktop layouts | Live | On a phone the sidebar becomes a menu and tables restack into rows |
| Forms and confirmations in side drawers | Live | |
| Buttons that say what they are doing | Live | "Signing in…", "Saving…", "Sending…", and they cannot be pressed twice |
| Each page names itself in the browser tab | Live | "Find jobs \| AW-TEAM", "Pipeline \| AW-TEAM" and so on, so tabs, history and bookmarks say which page they are |
| Loading states that keep the page's frame | Live | While a page waits for its data, the heading band, the way back and the place of the buttons are already drawn, so nothing jumps when the data arrives |
| The same validation in the form and on the server | Live | Limits are written once, in [`lib/forms/rules.ts`](../lib/forms/rules.ts) |
| Signed-out visitors kept out of the portal and the API | Live | [`proxy.ts`](../proxy.ts), and every route checks the session and the role itself |
| Photos stored privately | Live when storage is on | Served only to the person and to recruiters |
| Health check | Live | `/api/health` says whether the app can reach the database and whether its tables match this version |
| Demo data | Live | `npm run db:seed`. It refuses a production or remote database |

## History

- **December 2026, the portal.** Candidate accounts, search with reasons, recommendations, saved roles, job alerts, applications with a tracker and an inbox; for the recruiter an overview, job posting, a pipeline board and list, candidate details with private notes, and CSV export.
- **23 December 2026.** Public job pages with search, the employers page with its enquiry form, password reset by email (off), what each side does at every step, and a new landing page around one hero photograph and the East Africa to UAE route. The recruitment policy page.
- **24 December 2026.** The company's details in one file. A page to check an offer and report a false one. What comes with each job, item by item. A reference on every job, sharing on WhatsApp, an accommodation filter. Interviews with a date, a time and a place that the candidate confirms. Later that day: a new menu and footer, a section on what candidates pay, a photograph beside the offer checks, new portraits, and one colour grade over all the photographs.
