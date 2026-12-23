import type { SocialName } from "@/components/ui/social-paths";
import type { images } from "@/lib/images";

/**
 * All copy, links and contact details of the public site.
 * PLACEHOLDER: dummy data the business must replace. DRAFT: copy to confirm before launch.
 * Never add a statistic, client, licence or vacancy that is not real.
 */

export const site = {
  /** Short name, used in running text. */
  name: "AW-TEAM",
  /** Full name, used in the page title, the footer and structured data. */
  fullName: "AW-TEAM International Job Agency",
  descriptor: "International Job Agency",
  tagline: "African talent, Middle East opportunity",
  slogan: "Job is Us",
  description:
    "AW-TEAM connects African talent with meaningful employment opportunities across the Middle East, starting with the United Arab Emirates.",
  year: 2026,
} as const;

/** The public jobs pages, and the candidate portal in this app. */
export const portal = {
  /** Every published role, open to anyone. */
  jobs: "/jobs",
  register: "/register",
  signIn: "/login",
  /** A job's page inside the portal. Visitors who are not signed in are sent to sign in first. */
  job: (slug: string) => `/dashboard/jobs/${slug}`,
} as const;

/** PLACEHOLDER: dummy contact details. Replace before launch. */
export const contact = {
  email: "hello@aw-team.example",
  phoneDisplay: "+000 000 000 000",
  phoneHref: "tel:+000000000000",
} as const;

/** PLACEHOLDER: social links point at the contact block until real profiles exist. */
export const socials: Array<{ name: SocialName; label: string; href: string }> = [
  { name: "linkedin", label: "LinkedIn", href: "#contact" },
  { name: "instagram", label: "Instagram", href: "#contact" },
  { name: "facebook", label: "Facebook", href: "#contact" },
  { name: "whatsapp", label: "WhatsApp", href: "#contact" },
];

export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

/** PLACEHOLDER: facts for the legal pages. A null prints "to be confirmed". Have both pages reviewed by a lawyer. */
export const legal: {
  entity: string | null;
  address: string | null;
  governingLaw: string | null;
  minimumAge: number | null;
  /** Shown as "Last updated" on both pages. Change it whenever the text changes. */
  updated: string;
} = {
  entity: null,
  address: null,
  governingLaw: null,
  minimumAge: null,
  updated: "21 December 2026",
};

/** Search engines are turned away unless SITE_INDEXING=on at build time. */
export const indexing = process.env.SITE_INDEXING === "on";

/** PLACEHOLDER: replace with the real licence and registration statement. */
export const licenceNote = "Licence and registration details to be added.";

/** Hash links carry the "/" so they also work from the jobs and employers pages. */
export const navLinks = [
  { label: "About", href: "/#about" },
  { label: "Industries", href: "/#industries" },
  { label: "For Employers", href: "/employers" },
  { label: "Contact", href: "#contact" },
];

/** The corridor, as the hero states it. */
export const corridor = { origin: "Africa", destination: "Middle East" } as const;

/** Destination markets. Only `current` is served today; the page labels the rest as future. Ids match the map. */
export type Market = { id: string; country: string; place: string; status: "current" | "future" };
export const markets: Market[] = [
  { id: "ARE", country: "United Arab Emirates", place: "Dubai · Abu Dhabi", status: "current" },
  { id: "SAU", country: "Saudi Arabia", place: "Riyadh", status: "future" },
  { id: "QAT", country: "Qatar", place: "Doha", status: "future" },
  { id: "OMN", country: "Oman", place: "Muscat", status: "future" },
  { id: "BHR", country: "Bahrain", place: "Manama", status: "future" },
  { id: "KWT", country: "Kuwait", place: "Kuwait City", status: "future" },
];

/** DRAFT: where candidates come from, per the first client brief. Confirm the list. */
export const originCountries = ["Tanzania", "Kenya", "Uganda", "Rwanda", "Burundi", "DR Congo"];

/** DRAFT: the sectors and role types named in the brief. Keys match lib/images.ts. */
export const industries: Array<{ key: keyof typeof images; title: string; description: string }> = [
  { key: "hotels", title: "Hospitality & Hotels", description: "Hotel staff for front-of-house, guest services and back-of-house teams." },
  { key: "restaurants", title: "Restaurants & Food Services", description: "Restaurant staff, kitchen assistants and service teams." },
  { key: "housekeeping", title: "Housekeeping & Cleaning", description: "Housekeepers, room attendants and cleaning staff." },
  { key: "logistics", title: "Logistics & Warehousing", description: "Warehouse and logistics workers who keep goods moving." },
  { key: "construction", title: "Construction & General Labour", description: "Construction workers and general support on site." },
  { key: "facilities", title: "Facilities & Support Services", description: "Facilities staff and day-to-day operational support." },
];

/** What a registered candidate can do in the portal today. Each line names a real portal feature. */
export const portalFeatures = [
  { title: "Create your profile", description: "Register once and tell us about your experience and the work you are looking for." },
  { title: "Search and save roles", description: "Keep the roles that suit you and get an alert when a new one matches." },
  { title: "Apply and follow progress", description: "Apply from your account and see each application's status in one place." },
];

/** The four steps in the brief, and who acts in each. DRAFT: the descriptions. */
export const journey = [
  { title: "Discover opportunities", who: "You", description: "Read the open roles in full on this site. You do not need an account to look." },
  { title: "Create your profile and apply", who: "You", description: "Register once. Your profile is reused, so each application only asks what is new." },
  { title: "Screening and selection", who: "AW-TEAM, then the employer", description: "We screen applications and put suitable candidates forward. The employer makes the selection." },
  { title: "Offer and employment formalities", who: "The employer, with our guidance", description: "The employer makes the offer. We guide you through it and the formalities that apply to the role." },
];

/**
 * Candidate stories: genuine ones only, with the candidate's consent. The section is hidden while this is empty.
 * `photo` is a key in lib/images.ts; `video` is a link.
 */
export type Story = { quote: string; name: string; role: string; placement: string; photo?: keyof typeof images; video?: string };
export const stories: Story[] = [];

/** DRAFT: employer copy written from the brief. */
export const employerPoints = [
  { title: "Tell us what you need", description: "The roles, the numbers and when you need people to start." },
  { title: "Meet suitable candidates", description: "We source and screen candidates from African countries and put forward those who fit." },
  { title: "You make the selection", description: "You decide who to hire. We stay involved through the steps that follow." },
];

/** The screening steps. Each describes what the portal does today; add documents or references once they exist. */
export const screening = [
  { title: "A complete profile", description: "Each candidate registers their experience, skills, languages and the shifts they can work." },
  { title: "Your own questions", description: "You choose up to eight questions for a role. A candidate has to answer them before the application can be sent." },
  { title: "A recruiter reads it", description: "Our recruiters read the profile and the answers, and keep notes on every application." },
  { title: "Interview", description: "Candidates who fit are invited to interview, and told where they stand at each stage." },
  { title: "Your decision", description: "You meet the people we put forward and decide who to hire." },
];

/** DRAFT: who does what. Confirm with the business, and add visas, travel and fees once they are settled. */
export const responsibilities = [
  {
    title: "What AW-TEAM does",
    items: [
      "Publishes your role with the details you confirm.",
      "Finds candidates and collects their applications.",
      "Screens applications and puts forward those who fit.",
      "Keeps candidates informed, including when the answer is no.",
    ],
  },
  {
    title: "What you do",
    items: [
      "Give full and accurate details of the work, the pay and what you provide.",
      "Choose the screening questions for each role.",
      "Interview the candidates and make the selection.",
      "Make the offer and provide the employment contract.",
    ],
  },
];

/** DRAFT: the commitments in the brief. */
export const principles = [
  { title: "Clear job details first", description: "You can read a role in full before you register. If the employer has not confirmed something, we leave it out and do not guess." },
  { title: "No false promises", description: "Applying does not guarantee an offer or a visa. The employer makes the selection." },
  { title: "You know where you stand", description: "Every application shows its stage in your account, from sent to decided. We also say so when the answer is no." },
  { title: "Your information is protected", description: "Only our recruiters see your profile. An employer receives your details only for a role you applied for." },
  { title: "Respect for workers", description: "We answer every candidate plainly and treat them fairly, hired or not." },
];

/** General advice on checking an offer, not claims about AW-TEAM. */
export const offerChecks = [
  { title: "Find the role here", short: "Look for the role on this site. If it is not here, check with us first.", description: "Look for the role on this site. If someone offers you a job in our name and you cannot find it here, check with us first." },
  { title: "Check who is writing", short: "Make sure a message came from us before you send personal details.", description: "Our contact details are at the foot of every page. Make sure a message came from us before you send a passport copy or any personal details." },
  { title: "Do not pay on a message", short: "Creating an account and applying are free. If anyone asks for money in our name, stop and ask us.", description: "Creating an account and applying are free. If anyone asks you for money in our name, stop and ask us before you pay." },
  { title: "Read the written offer", short: "Read the employer’s written terms before you accept, and ask about anything missing.", description: "An offer comes from the employer, with its own terms. Read them before you accept, and ask about anything that is missing." },
];

/** DRAFT. Left out until the business answers them: later fees, visas and permits, what employers pay, how long it takes. */
export const faqs: Array<{ audience: "Candidates" | "Employers"; items: Array<{ q: string; a: string }> }> = [
  {
    audience: "Candidates",
    items: [
      { q: "Do I need an account to see jobs?", a: "No. Every open role can be read in full on the jobs page. You create an account when you decide to apply." },
      { q: "Do I need to pay to register or apply?", a: "No. Creating an account, looking at roles and applying are free. If anyone asks you for money in our name, stop and contact us." },
      { q: "How do I know a job is genuine?", a: "Look for it on our jobs page. If someone offers you a job in our name that is not listed there, write to us before you send money, documents or personal details." },
      { q: "Do I need to have worked abroad before?", a: "That depends on the role. Each one lists what the employer asks for, and some are marked as needing no experience." },
      { q: "What documents do I need?", a: "You do not upload any documents to register or apply. If a role needs a licence or a certificate, its page says so." },
      { q: "Where are the roles based?", a: "Our first focus is the United Arab Emirates, particularly Dubai and Abu Dhabi. Every role states its own location." },
      { q: "Does registering guarantee me a job?", a: "No. Registering lets you apply for roles. Employers make the final selection, and no stage of the process guarantees an offer or a visa." },
      { q: "What happens if I withdraw my application?", a: "It leaves the employer’s list. You can apply again for the same role while it is still open." },
    ],
  },
  {
    audience: "Employers",
    items: [
      { q: "How do we send you a request?", a: "Use the form on the employers page. Tell us the roles, the number of people and when you need them. Our recruitment team answers by email." },
      { q: "Which roles can you help us fill?", a: "Skilled and operational roles in hospitality, food services, housekeeping, logistics, construction and facilities." },
      { q: "Where do your candidates come from?", a: `We recruit from ${originCountries.slice(0, -1).join(", ")} and ${originCountries.at(-1)}.` },
      { q: "How are candidates screened?", a: "Each candidate completes a profile and answers the questions you choose for the role. Our recruiters read both before anyone is put forward to you." },
      { q: "Who decides who is hired?", a: "You do. We put forward candidates who fit. You interview, select and make the offer." },
    ],
  },
];
