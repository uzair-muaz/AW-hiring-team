# Quality upgrade, 23 December 2026

What was found, changed and measured while carrying out the "Premium Product Transformation" brief. The work was done on the existing site: no rebuild, no new dependency, and no change to accounts, the database or the API, apart from the health check.

## 1. Audit findings

The live site was checked first (https://aw-hiring-team.vercel.app).

| Priority | Finding | State |
| --- | --- | --- |
| P0 | `/jobs` says "could not be loaded" and every job page says "not found". The deployed code reads `jobs.benefits`, `jobs.contract_length` and the `employer_enquiries` table. The live database has none of them. The employer form cannot save either | Cause found and reproduced. The code now reports it properly. **The live database still needs its update** (part 9) |
| P0 | `/api/health` answered "ok" during that fault | Fixed: it answers 503 when the tables are behind the code |
| P0 | A job page showed a fault as "not found" | Fixed |
| P1 | The hero used two pictures and named the whole Gulf as the market | Fixed |
| P1 | No statement of how AW-TEAM recruits, what it costs and what is undecided | New `/recruitment-policy`, with open points marked |
| P1 | Lighthouse accessibility 93 on the landing page | Fixed: 100 |
| P2 | Employer and candidate sections repeated each other's layout and wording | Fixed |
| P2 | The form's trap field relied on being moved off screen | Fixed: it is hidden from people and from screen readers |

Worked already and kept: sign-in and registration, password reset (off until an email service is connected), saved jobs, applications and their tracker, notifications, the recruiter pipeline.

## 2. Design decisions

- **One idea:** East Africa to the Emirates. The hero, the map, the sign-in pages and the footer all say the same route: Kenya, Uganda and Tanzania to Dubai and Abu Dhabi. Other Gulf countries appear only on the map and skyline, in grey, marked as future markets.
- **The palette stays** charcoal, ivory and champagne. The ivory is warmer. The brief's champagne `#B69A70` was tried on paper and not used: as text on ivory it reaches a contrast of 2.3 to 1, where 4.5 is the minimum.
- **The type stays** Cormorant Garamond with Manrope. Headlines are larger and fewer, and the small gold label above most sections is gone.
- **Each section has its own form:** a statement, a portrait at the page edge, a map, an uneven picture grid, a list of jobs, a split page for the two audiences, a chart of who acts when, and a charter. No row of identical cards.
- **Motion** is limited to the hero's entrance, the map's routes and small responses to the pointer. No pinned sections. With reduced motion set, nothing runs.

## 3. Hero

**Concept:** three colleagues from different trades, in one photograph and one evening light, at the entrance of a building in the Gulf. They are calm and sure of themselves. The dark wall beside them carries the headline, with a faint pattern of light from a carved screen.

**Built with** a new wide picture, generated with AI for this space. It fills the whole first screen on desktop and the top of the screen on phones. A dark fade keeps the text readable, and the crop holds all three faces in view at every width. There is no second picture, card or frame.

The file is 1672 pixels wide. That is enough for ordinary laptops and phones, and slightly soft on very large or high-density screens.

## 4. Product issues fixed

- Three separate states for jobs: roles, no roles, and "could not be loaded" with a retry and a contact address. They cover the landing page, `/jobs` and each job page.
- `/jobs` can show only roles that need no experience, and can be ordered by newest, highest pay or closing date. Every choice is in the address and survives a new search.
- A job page opens with its pay, contract and hours.
- Closed and draft roles are never shown as open.
- The health check compares the database with the code.
- The recruitment policy is in the footer, the sitemap and the questions.

## 5. Weaknesses found in review, ranked, and what was done

The pages were built, photographed at six widths, criticised and corrected, then photographed again.

| # | Weakness | Fix |
| --- | --- | --- |
| 1 | The hero headline ran across a face | Smaller headline, and later a wide picture with room for it |
| 2 | The navigation disappeared over the bright photograph on `/employers` | A dark fade behind it |
| 3 | On a 360 px phone the main button fell below the first screen | Tighter spacing in the hero |
| 4 | Pay was missing from the top of a job page | Added beside the title |
| 5 | The map was small, dim and cut "Dubai, Abu Dhabi" at the edge | Cropped to the route, brighter land, label on two lines |
| 6 | After that crop the map had hard edges like a box | All four sides fade out |
| 7 | "New" stood on every job, so it said nothing | Shown only while most roles are older |
| 8 | The filters filled the first phone screen of `/jobs` | Two fields side by side, shorter header |
| 9 | The landing page was too long, above all on phones | Less empty space; four industries in two columns |
| 10 | Hero label and closing line too faint over the photographs on phones | Darker fades; measured again |
| 11 | The opening statement broke into three ragged lines | Two lines each, at every desktop width |
| 12 | Industry pictures did not line up | Aligned to one top edge |
| 13 | The phone number read as "+ooo ooo" in old-style figures | Lining figures |
| 14 | "No experience needed" broke across two lines | Its own line |
| 15 | City names collided with Oman on phones | Left to the list above the map |
| 16 | "Back to the site" wrapped in the phone header of the legal pages | Hidden there; the logo does the same |
| 17 | The hero's route line wrapped on small phones | One line at every width |
| 18 | The `/employers` hero stopped short of the screen | Full height |

## 6. Pages and components changed

- **Pages:** landing page, `/jobs`, `/jobs/<slug>`, `/employers`, `/recruitment-policy` (new), the shared legal layout, sign-in wording, not-found, sitemap, `/api/health`.
- **Sections:** new `Proposition`, `Paths` and `Process`; rewritten `Hero`, `About`, `Industries`, `Network`, `Responsible`, `Faq` and `FinalCTA`; removed `Journey` and `Employers`, which the new ones replace.
- **Jobs:** `JobRows`, `JobSearch`, new `JobsUnavailable`, and `lib/jobs/public.ts`.
- **Copy and data:** `lib/site.ts`. **Styles:** `app/globals.css`.
- **Portal:** inspected on desktop and phone for candidate and recruiter. Only the logo's accessible name changed.

## 7. Testing

Everything ran in Chrome against a production build and the local demo database.

| Check | Result |
| --- | --- |
| Main journeys as candidate and recruiter | 62 of 62 |
| Edge cases: bad input, limits, permissions, closing dates | 94 of 95. The one failure is an old test that expects no sitemap; there is one now, empty until indexing is on |
| Sign-in, sign-out and what is left on the page for the next person | 31 of 31, and 8 of 8 |
| Public flows: search, apply, enquiry, password reset, menu | 40 of 40 |
| New checks: headlines, one hero image, filters and order, links, trap field, tap targets, reduced motion, no JavaScript | 44 of 44 |
| Page titles | 35 of 35 |
| Nine public pages at 1440, 1280, 1024, 768, 390 and 360 px: sideways scroll, cut text, console errors | 54 of 54 |
| Contrast of text over photographs, measured from the pixels | 361 texts, none below the minimum |
| The live fault, reproduced on a database copy without the new columns | All three pages say "could not be loaded"; health answers 503 |

The two flow suites and the edge suite first showed failures while several suites ran at once. Each passed when run alone.

Not tested: real phones, Safari and Firefox (all runs used Chrome), real emails through Resend, Google sign-in, photo storage.

## 8. Lighthouse

Measured with Lighthouse 13. "Before" is the live site. "After" is a production build on a local machine, so it has no real network delay, and the performance figures are not a strict comparison. Measure again after deployment.

| Page | Performance | Accessibility | Best practices | SEO | LCP | Blocking time | Layout shift |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home, phone, before | 90 | 93 | 100 | 69 | 2.9 s | 260 ms | 0 |
| Home, phone, after (3 runs) | 89, 90, 94 | 100 | 100 | 69 | 2.4 s | 210 to 360 ms | 0 |
| Home, desktop, before | 100 | 93 | 100 | 69 | 0.4 s | 0 ms | 0 |
| Home, desktop, after | 100 | 100 | 100 | 69 | 0.5 s | 20 ms | 0 |
| Employers, phone, before | 98 | 100 | 100 | 69 | 1.8 s | 140 ms | 0 |
| Employers, phone, after | 95 | 100 | 100 | 69 | 1.8 s | 250 ms | 0 |
| Employers, desktop, after | 100 | 100 | 100 | 69 | 0.6 s | 0 ms | 0.007 |
| Jobs, phone, after | 97 | 100 | 100 | 66 | 1.1 s | 200 ms | 0 |
| A job, phone, after | 99 | 100 | 100 | 54 | 1.1 s | 150 ms | 0 |

- **SEO is low on purpose.** The site is hidden from search engines, and Lighthouse counts that heavily. It clears when `SITE_INDEXING=on` is set.
- A job page also fails "meta description". The description exists: Next.js sends it after the first part of the page for browsers, and in the head for WhatsApp and Facebook previews.
- **Performance on phones did not improve.** Blocking time is the cost of starting the page's scripts and laying out a long page. No single part stands out.

## 9. Remaining issues and business decisions

**Blocking**

1. The live database needs `npm run db:setup`, which adds two columns and one table and removes nothing. Until then the live jobs pages and the employer form do not work.
2. The demo recruiter's password is written in this repository's README. Change it before real people register.

**Decisions only the business can make.** Each is marked on the legal pages, not guessed.

- The registered company name, address and governing law
- The recruitment licence or registration, its number and who issued it
- Whether a candidate ever pays anything after being selected, for what and when
- Who arranges and pays for visas and travel
- How employers and vacancies are checked before a role is published
- How long data is kept, and where it is hosted
- Real email, phone and social profiles. The social icons lead to the contact block for now
- A lawyer's review of all three legal pages

**Not built:** email verification for new accounts, document upload, and automatic database updates on deployment. All three are planned in [`RELEASES.md`](RELEASES.md).

**Pictures:** the hero and the closing picture would be sharper from larger files. All people shown are AI-generated and must not be presented as real candidates.
