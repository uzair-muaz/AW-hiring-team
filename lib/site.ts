import type { SocialName } from "@/components/ui/social-paths";
import type { images } from "@/lib/images";

/**
 * Single source of content for the AW marketing site.
 * Anything flagged PLACEHOLDER is dummy data to be replaced by the business.
 * Anything flagged DRAFT is copy written from the brief and should be confirmed before launch.
 * Nothing here states a statistic, a client, a licence or a vacancy.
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

/** The existing candidate portal in this app. */
export const portal = {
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

/**
 * PLACEHOLDER: the facts the legal pages need from the business. While a value is null the pages
 * print a visible "to be confirmed" note in its place, so nothing is invented. Fill these in and
 * have both pages reviewed by a lawyer before launch.
 */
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

/**
 * Search engines. Off until launch: every page carries a noindex tag and robots.txt turns crawlers
 * away. To switch it on, set SITE_INDEXING=on in the environment and rebuild.
 */
export const indexing = process.env.SITE_INDEXING === "on";

/** PLACEHOLDER: replace with the real licence and registration statement. */
export const licenceNote = "Licence and registration details to be added.";

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Industries", href: "#industries" },
  { label: "Opportunities", href: "#opportunities" },
  { label: "Employers", href: "#employers" },
  { label: "Contact", href: "#contact" },
];

/** The corridor, as the hero states it. */
export const corridor = { origin: "Africa", destination: "Middle East" } as const;

/**
 * Destination markets. Only `current` is where AW is focused today; the rest are markets the
 * business intends to reach, and the page says so wherever they appear. Change a market's
 * status here when that changes. Ids match the shapes in the network map.
 */
export type Market = { id: string; country: string; place: string; status: "current" | "future" };
export const markets: Market[] = [
  { id: "ARE", country: "United Arab Emirates", place: "Dubai · Abu Dhabi", status: "current" },
  { id: "SAU", country: "Saudi Arabia", place: "Riyadh", status: "future" },
  { id: "QAT", country: "Qatar", place: "Doha", status: "future" },
  { id: "OMN", country: "Oman", place: "Muscat", status: "future" },
  { id: "BHR", country: "Bahrain", place: "Manama", status: "future" },
  { id: "KWT", country: "Kuwait", place: "Kuwait City", status: "future" },
];

/**
 * The countries the map draws routes from. They come from the earlier client brief, which named
 * them as where AW's candidates come from. DRAFT: confirm the list.
 */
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
  { title: "Browse and save roles", description: "Search the roles published in the portal and keep the ones that suit you." },
  { title: "Apply and follow progress", description: "Apply from your account and see each application's status in one place." },
];

/** The four steps in the brief. DRAFT: the descriptions. */
export const journey = [
  { title: "Discover opportunities", description: "Browse the roles published in the AW portal and find the ones that match your experience." },
  { title: "Create your profile and apply", description: "Register once, complete your profile and apply to the roles that suit you." },
  { title: "Screening and employer selection", description: "Applications are screened and suitable candidates are put forward. The employer makes the selection." },
  { title: "Placement and employment formalities", description: "If you are selected, we guide you through the offer and the formalities that apply to the role." },
];

/**
 * Candidate stories. Empty until there are genuine ones: the section renders nothing while this is empty.
 * Add a story only with the candidate's consent. `photo` is a key in lib/images.ts; `video` is a link to a
 * hosted film of the candidate, if one exists.
 */
export type Story = { quote: string; name: string; role: string; placement: string; photo?: keyof typeof images; video?: string };
export const stories: Story[] = [];

/** DRAFT: employer copy written from the brief. */
export const employerPoints = [
  { title: "Tell us what you need", description: "The roles, the numbers and when you need people to start." },
  { title: "Meet suitable candidates", description: "We source and screen candidates from African countries and put forward those who fit." },
  { title: "You make the selection", description: "You decide who to hire. We stay involved through the steps that follow." },
];

/** The five commitments in the brief. DRAFT: the descriptions. */
export const principles = [
  { title: "Transparency", description: "Candidates and employers see the same information about a role: the work, the location and what is required." },
  { title: "Candidate support", description: "People are guided through each stage instead of being left to work it out alone." },
  { title: "Clear communication", description: "We say where an application stands, and we say so when the answer is no." },
  { title: "Responsible practices", description: "Recruitment is carried out with care for how people are sourced, screened and introduced." },
  { title: "Respect for workers", description: "Every candidate is a person with a family, a skill and a future, and is treated that way." },
];

/**
 * DRAFT: answers written only from what this site and the brief already state. Questions the business
 * still has to answer (fees, documents, visas, timelines) are deliberately left out. Add them here.
 */
export const faqs: Array<{ audience: "Candidates" | "Employers"; items: Array<{ q: string; a: string }> }> = [
  {
    audience: "Candidates",
    items: [
      { q: "How do I apply for a role?", a: "Create a profile in the AW portal, then apply to any published role from your account. You can follow each application from the same place." },
      { q: "Do I need an account to see roles?", a: "Yes. Roles are listed inside the candidate portal, so you register and sign in to browse them and apply." },
      { q: "Where are the roles based?", a: "Our first focus is the United Arab Emirates, particularly Dubai and Abu Dhabi. Over time we intend to reach the wider Middle East. Every role states its own location." },
      { q: "Which kinds of work do you recruit for?", a: "Hospitality and hotels, restaurants and food services, housekeeping and cleaning, logistics and warehousing, construction and general labour, and facilities and support services." },
      { q: "Does registering guarantee me a job?", a: "No. Registering lets you apply for roles. Employers make the final selection, and no stage of the process guarantees an offer or a visa." },
    ],
  },
  {
    audience: "Employers",
    items: [
      { q: "How do we start recruiting through AW?", a: "Use the contact details at the foot of this page and tell us about the roles you need to fill. We will arrange a conversation about your requirements." },
      { q: "Where do your candidates come from?", a: "From African countries. We connect them with employers in the Middle East, beginning with the United Arab Emirates." },
      { q: "Which roles can you help us fill?", a: "Operational and general workforce roles across hospitality, food services, housekeeping, logistics, construction and facilities." },
    ],
  },
];
