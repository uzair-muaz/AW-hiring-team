import type { SocialName } from "@/components/ui/social-paths";
import { business } from "@/lib/business";
import type { images } from "@/lib/images";

/**
 * All copy and links of the public site. The business's own details (name, licence, contacts, social links) are in lib/business.ts.
 * DRAFT: copy to confirm before launch. Never add a statistic, client or vacancy that is not real.
 */

export const site = {
  name: business.name,
  fullName: business.tradingName,
  descriptor: "International Job Agency",
  tagline: "African talent, UAE opportunity",
  slogan: business.slogan,
  description: `${business.name} connects African talent with employment opportunities in the United Arab Emirates.`,
  year: 2026,
} as const;

/** The public jobs pages, and the candidate portal in this app. */
export const portal = {
  /** Every published role, open to anyone. */
  jobs: "/jobs",
  register: "/register",
  signIn: "/login",
  /** Look up a job reference, or report a false offer. */
  checkOffer: "/check-an-offer",
  /** A job's page inside the portal. Visitors who are not signed in are sent to sign in first. */
  job: (slug: string) => `/dashboard/jobs/${slug}`,
} as const;

export const contact = {
  email: business.email,
  phoneDisplay: business.phone,
  phoneHref: `tel:${business.phone.replace(/[^+\d]/g, "")}`,
};

const socialLabels: Record<SocialName, string> = { linkedin: "LinkedIn", instagram: "Instagram", facebook: "Facebook", x: "X", whatsapp: "WhatsApp" };
/** The networks that have an address in lib/business.ts. */
export const socials = (Object.keys(socialLabels) as SocialName[])
  .map((name) => ({ name, label: socialLabels[name], href: business.social[name] }))
  .filter((social) => social.href);

export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Recruitment Policy", href: "/recruitment-policy" },
];

/** Search engines are turned away unless SITE_INDEXING=on at build time. */
export const indexing = process.env.SITE_INDEXING === "on";

export type NavLink = { label: string; href: string; detail?: string };
export type NavEntry = {
  label: string;
  /** A plain link has an address. A group has items instead, and opens a panel. */
  href?: string;
  items?: NavLink[];
  /** Where the entry is marked as current: first path segments, and section ids of the landing page. */
  pages?: string[];
  sections?: string[];
};

/** The main menu, also used by the footer. Hash links carry the "/" so they work from every page. */
export const navigation: NavEntry[] = [
  { label: "About", href: "/#about", sections: ["about", "network"] },
  { label: "Industries", href: "/#industries", sections: ["industries"] },
  {
    label: "Candidates",
    pages: ["jobs", "check-an-offer"],
    sections: ["opportunities", "journey"],
    items: [
      { label: "Find jobs", href: portal.jobs, detail: "Every open role, no account needed" },
      { label: "How it works", href: "/#journey", detail: "The four steps, and who acts in each" },
      { label: "Check an offer", href: portal.checkOffer, detail: "Find out if it really came from us" },
      { label: "Create your profile", href: portal.register, detail: "Register once, apply to any role" },
    ],
  },
  {
    label: "Employers",
    pages: ["employers"],
    items: [
      { label: "Hire talent", href: "/employers", detail: "The roles we recruit for" },
      { label: "How we screen", href: "/employers#how-we-screen", detail: "The steps every applicant goes through" },
      { label: "Send an enquiry", href: "/employers#enquiry", detail: "Tell us the roles and the numbers" },
    ],
  },
  { label: "Contact", href: "#contact", sections: ["contact"] },
];

/** The corridor AW-TEAM works in today. */
export const corridor = { origin: "East Africa", destination: "The Emirates" } as const;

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

/** Where AW-TEAM recruits today, per the brief of 23 December 2026. */
export const originCountries = ["Kenya", "Uganda", "Tanzania"];

/** Countries offered in the candidate's profile. Wider than `originCountries`: anyone may register. */
export const homeCountries = [...originCountries, "Rwanda", "Burundi", "DR Congo"];

/** DRAFT: the sectors named in the brief, with typical roles. Keys match lib/images.ts. */
export const industries: Array<{ key: keyof typeof images; title: string; description: string; roles: string[] }> = [
  { key: "hotels", title: "Hospitality & Hotels", description: "Front-of-house, guest services and back-of-house teams.", roles: ["Front desk agents", "Bell attendants", "Guest services"] },
  { key: "restaurants", title: "Restaurants & Food Services", description: "Kitchen and service teams, from first jobs to trained cooks.", roles: ["Commis chefs", "Waiters", "Baristas", "Kitchen stewards"] },
  { key: "housekeeping", title: "Housekeeping & Cleaning", description: "Hotel rooms, homes and public areas.", roles: ["Room attendants", "Laundry attendants", "Cleaners", "Supervisors"] },
  { key: "logistics", title: "Logistics & Warehousing", description: "The people who receive, store and deliver goods.", roles: ["Warehouse pickers", "Forklift operators", "Drivers", "Inventory clerks"] },
  { key: "construction", title: "Construction & General Labour", description: "Skilled trades and general support on site.", roles: ["Masons", "Steel fixers", "Site helpers"] },
  { key: "facilities", title: "Facilities & Support Services", description: "Keeping buildings working, safe and staffed.", roles: ["Maintenance technicians", "Security officers", "Office assistants"] },
];

/** What a registered candidate can do in the portal today. Each line names a real portal feature. */
export const portalFeatures = [
  { title: "Create your profile", description: "Register once and tell us about your experience and the work you are looking for." },
  { title: "Search and save roles", description: "Keep the roles that suit you and get an alert when a new one matches." },
  { title: "Apply and follow progress", description: "Apply from your account and see each application's status in one place." },
];

/** The two audiences' own paths. Each line describes what the site and the portal do today. */
export const candidatePath = [
  { title: "Browse the open roles", description: "Search by work, place and experience." },
  { title: "Read the whole job", description: "Pay, place, hours and what the employer asks for, before you register." },
  { title: "Create your profile once", description: "Your experience, skills and languages, kept for every application." },
  { title: "Apply for free", description: "Answer the questions for the role and send." },
  { title: "Follow your progress", description: "See the stage of each application in your account." },
];
export const employerPath = [
  { title: "Share your requirements", description: "The roles, the numbers and when you need people." },
  { title: "We find candidates", description: "We publish the role and collect applications from East Africa." },
  { title: "We screen applicants", description: "Recruiters read each profile and the answers to your questions." },
  { title: "Review suitable profiles", description: "You meet the people who fit what you described." },
  { title: "You decide who to hire", description: "The selection and the offer are yours." },
];

/**
 * The four steps in the brief, and what each side does in them. `lead` marks who moves the step forward.
 * DRAFT: the descriptions.
 */
export type Actor = "you" | "agency" | "employer";
export const recruitmentSteps: Array<{ title: string; lead: Actor } & Record<Actor, string>> = [
  {
    title: "Discover opportunities",
    lead: "you",
    you: "Read the open roles in full. You do not need an account.",
    agency: "Publishes each role with the details the employer has confirmed.",
    employer: "Sends the role, the pay and what comes with the job.",
  },
  {
    title: "Create your profile and apply",
    lead: "you",
    you: "Register once, complete your profile and answer the role’s questions.",
    agency: "Receives the application and shows you its stage.",
    employer: "Chooses the questions every applicant answers.",
  },
  {
    title: "Screening and selection",
    lead: "agency",
    you: "Attend an interview if you are invited to one.",
    agency: "Reads the applications and puts forward the people who fit.",
    employer: "Meets candidates and decides who to hire.",
  },
  {
    title: "Offer and employment formalities",
    lead: "employer",
    you: "Read the written offer, ask questions, and decide.",
    agency: "Guides you through the offer and the formalities that apply.",
    employer: "Makes the offer and provides the employment contract.",
  },
];

/**
 * Candidate stories: genuine ones only, with the candidate's consent. The section is hidden while this is empty.
 * `photo` is a key in lib/images.ts; `video` is a link.
 */
export type Story = { quote: string; name: string; role: string; placement: string; photo?: keyof typeof images; video?: string };
export const stories: Story[] = [];

/** The screening steps. Each describes what the portal does today; add documents or references once they exist. */
export const screening = [
  { title: "A complete profile", description: "Each candidate registers their experience, skills, languages and the shifts they can work." },
  { title: "Your own questions", description: "You choose up to eight questions for a role. A candidate has to answer them before the application can be sent." },
  { title: "A recruiter reads it", description: "Our recruiters read the profile and the answers, and keep notes on every application." },
  { title: "Interview", description: "Candidates who fit are invited to interview, and told where they stand at each stage." },
  { title: "Your decision", description: "You meet the people we put forward and choose who to hire." },
];

/** DRAFT: who does what. */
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
      "Pay for the recruitment, the work permit, the visa and the medical test. Candidates pay none of it.",
    ],
  },
];

/** The commitments in the brief, limited to what the site and the portal can show today. DRAFT: the descriptions. */
export const principles = [
  { title: "Honest job information.", description: "A role shows the pay, the place and the terms the employer has confirmed. If something is not confirmed, the page says so. We do not guess." },
  { title: "Costs in the open.", description: "You never pay us: not to register, not to apply, and not after you are selected. The employer pays for our work." },
  { title: "No guarantee we cannot keep.", description: "Applying does not guarantee an interview, an offer or a visa. Employers decide who is hired. Authorities decide on visas." },
  { title: "Privacy by default.", description: "Your profile is not public. Our recruiters see it. An employer receives your details only if you applied for its role and we put you forward." },
  { title: "Opportunities you can check.", description: "Every role we publish has a reference that anyone can look up on this site, with or without an account." },
  { title: "An answer at every stage.", description: "Your account shows where each application stands, from sent to decided. It also says so when the answer is no." },
];

/** General advice on checking an offer, not claims about AW-TEAM. */
export const offerChecks = [
  { title: "Look up the reference", short: "Every role we publish has a reference. Look it up on this site before you go further." },
  { title: "Check who is writing", short: "Make sure a message came from us before you send personal details." },
  { title: "Do not pay on a message", short: "We never ask candidates for money. If anyone does in our name, do not pay, and tell us." },
  { title: "Read the written offer", short: "Read the employer’s written terms before you accept, and ask about anything missing." },
];

/** Signs of a false offer, for the check-an-offer page. General advice, not claims about any company. */
export const warningSigns = [
  { title: "They ask you to pay", description: "For registration, an interview, a visa, a medical test, a ticket or “processing”. We never do. The law in the UAE does not let an employer pass the costs of recruitment on to a worker." },
  { title: "They are in a hurry", description: "“Pay today or lose the place.” A real offer gives you time to read it and to ask." },
  { title: "They promise the visa", description: "Only the authorities decide on visas. Nobody can guarantee one." },
  { title: "Nothing is in writing", description: "No employer’s name, no written terms, or an answer of “later” when you ask for them." },
  { title: "The details do not match", description: "The pay, the place or the employer is different from the role on this site." },
  { title: "They want your papers early", description: "A passport copy, a bank card or a one-time code, before you have spoken to anyone who can explain the job." },
];

/** For someone who has already paid or sent documents. */
export const afterPaying = [
  "Do not pay again, even if they say it is the only way to get your money back.",
  "Keep every message, number, receipt and account name.",
  "Tell your bank or mobile money service at once, and ask if the payment can be stopped.",
  "Report it to the police where you live, and to us below.",
];

/**
 * DRAFT. The answers on costs, visas and shared details repeat the recruitment policy: change them together.
 */
export const faqs: Array<{ audience: "Candidates" | "Employers"; items: Array<{ q: string; a: string }> }> = [
  {
    audience: "Candidates",
    items: [
      { q: "Do I need an account to see jobs?", a: "No. Every open role can be read in full on the jobs page. You create an account when you decide to apply." },
      { q: "Do I need to pay to register or apply?", a: "No. Creating an account, looking at roles and applying are free. If anyone asks you for money in our name, do not pay, and tell us." },
      { q: "Will there be costs later, if I am selected?", a: "You never pay us, before or after you are selected. The employer pays for our work, the work permit, the visa and the medical test. A personal document, such as a passport, is paid for at the office that issues it, never to us." },
      { q: "Who arranges the visa?", a: "The employer arranges and pays for the work permit, the visa and the medical test. The authorities decide whether to grant them. Travel and accommodation depend on the role: the job page says whether each is provided, not provided or not confirmed yet. If it is not confirmed, ask before you accept an offer." },
      { q: "What do I need to qualify?", a: "Each role lists what the employer asks for. Some are marked as needing no experience." },
      { q: "What documents do I need?", a: "You do not upload any documents to register or apply. If a role needs a licence or a certificate, its page says so." },
      { q: "How do I follow my application?", a: "Sign in and open your applications. Each one shows its stage, and you get a message in your account when it changes." },
      { q: "How do I know a job is genuine?", a: "Ask for the job’s reference and look it up on the page Check an offer. If someone offers you a job in our name and we have no such role, do not send money, documents or personal details, and report it to us on the same page." },
      { q: "Who sees my details?", a: "Our recruiters see your profile and your applications. An employer receives your details only if you applied for its role and we put you forward: your name, experience, skills, languages and answers. Your phone number and email address follow only when it wants to interview you or make you an offer. Other candidates never see them." },
      { q: "Does registering guarantee me a job?", a: "No. Registering lets you apply for roles. Employers make the final selection, and no stage of the process guarantees an offer or a visa." },
    ],
  },
  {
    audience: "Employers",
    items: [
      { q: "Which roles can you help us fill?", a: "Skilled and operational roles in hospitality, food services, housekeeping, logistics, construction and facilities." },
      { q: "Where do your candidates come from?", a: `We recruit from ${originCountries.slice(0, -1).join(", ")} and ${originCountries.at(-1)}.` },
      { q: "How are candidates screened?", a: "Each candidate completes a profile and answers the questions you choose for the role. Our recruiters read both before anyone is put forward. If you need references or other checks, say so in your enquiry." },
      { q: "Who decides who is hired?", a: "You do. We put forward candidates who fit. You interview, select and make the offer." },
      { q: "What does recruitment cost?", a: "It depends on the roles and the number of people. You get our terms in writing before you commit to anything. The employer pays: candidates are never charged." },
      { q: "How do we send you a request?", a: "Use the form on the employers page. Tell us the roles, the number of people and when you need them. Our recruitment team answers by email." },
    ],
  },
];
