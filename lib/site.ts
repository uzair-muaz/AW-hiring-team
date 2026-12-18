import type { SocialName } from "@/components/ui/social-paths";

/**
 * Single source of content for the AW-TEAM marketing site.
 * Anything flagged PLACEHOLDER is dummy data to be replaced by the client.
 */

export const site = {
  /** Short name, used in running text. */
  name: "AW-TEAM",
  /** Full name from the client brief, used in the page title, the footer and structured data. */
  fullName: "AW-TEAM International Job Agency",
  descriptor: "International Job Agency",
  tagline: "From East Africa to the World",
  slogan: "Job is Us",
  description:
    "AW-TEAM connects skilled, semi-skilled and support talent from East Africa with leading employers across the Middle East and beyond.",
  year: 2026,
} as const;

/** The existing candidate portal in this app. */
export const portal = {
  register: "/register",
  signIn: "/login",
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
  { name: "x", label: "X", href: "#contact" },
  { name: "whatsapp", label: "WhatsApp", href: "#contact" },
];

/** PLACEHOLDER: legal pages do not exist yet. */
export const legalLinks = [
  { label: "Privacy Policy", href: "#contact" },
  { label: "Terms & Conditions", href: "#contact" },
  { label: "Recruitment Policy", href: "#contact" },
];

/** PLACEHOLDER: replace with the real licence and registration statement. */
export const licenceNote = "Licence and registration details to be added.";

export const navLinks = [
  { label: "Home", href: "#top" },
  { label: "About Us", href: "#mission" },
  { label: "For Candidates", href: "#candidates" },
  { label: "For Employers", href: "#employers" },
  { label: "Industries", href: "#industries" },
  { label: "Contact", href: "#contact" },
];

/** The four assurances from the client brief. */
export const trustPoints = ["Trusted recruitment", "Ethical & compliant", "International placements", "Employer partnerships"];

/** The corridor is described by region first. The named countries come from the client brief, which ends both lists with "and more". */
export const regions = { origin: "East Africa", destination: "Middle East" } as const;
export const originCountries = ["Tanzania", "Kenya", "Uganda", "Rwanda", "Burundi", "DR Congo"];
export const destinationCountries = ["UAE", "Saudi Arabia", "Qatar", "Bahrain", "Oman", "Kuwait"];

/**
 * Role levels, in the client's own terms: support, semi-skilled and skilled.
 * The examples are role types, not vacancies. Edit them to match what AW-TEAM recruits for.
 */
export const roleLevels = [
  {
    title: "Support & general roles",
    description: "For dependable people who are ready to work and learn. Experience helps, but it is not always required.",
    examples: ["Cleaners & housekeepers", "Tea makers & office assistants", "Helpers & loaders", "Security & support staff"],
  },
  {
    title: "Semi-skilled roles",
    description: "For people with practical experience or training in a specific job.",
    examples: ["Drivers & delivery riders", "Waiters & kitchen staff", "Machine operators", "Caregivers"],
  },
  {
    title: "Skilled & professional roles",
    description: "For qualified people whose trade or profession travels with them.",
    examples: ["Engineers & technicians", "Nurses & healthcare professionals", "Chefs & hospitality managers", "Pilots & cabin crew"],
  },
];

export type IndustryKey = "construction" | "hospitality" | "healthcare" | "logistics" | "trades" | "facilities";

/**
 * The ten sectors in the client brief. These six have a photograph and form the
 * mosaic; `moreSectors` below are listed under it until they have photographs too.
 * Every description runs from professional roles to support roles, so no sector
 * reads as entry-level work only. Confirm the role lists with the client.
 * The keys match the image files in lib/images.ts.
 */
export const industries: Array<{ key: IndustryKey; title: string; description: string }> = [
  { key: "construction", title: "Engineering & Technical", description: "Engineers, project managers, technicians and site teams." },
  { key: "hospitality", title: "Hospitality & Food Service", description: "Hotel and restaurant managers, chefs, service and housekeeping teams." },
  { key: "healthcare", title: "Healthcare & Hospital", description: "Nurses, clinical specialists, laboratory technicians and carers." },
  { key: "logistics", title: "Logistics & Drivers", description: "Supply chain planners, fleet supervisors, drivers and warehouse teams." },
  { key: "trades", title: "Agriculture & Skilled Trade", description: "Agronomists, electricians, welders, mechanics and farm teams." },
  { key: "facilities", title: "General & Support Roles", description: "Office administrators, security staff, tea makers, cleaners and helpers." },
];

export type SectorIcon = "aviation" | "delivery" | "sports" | "arts";

export const moreSectors: Array<{ icon: SectorIcon; title: string; description: string }> = [
  { icon: "aviation", title: "Aviation", description: "Pilots, cabin crew, aircraft technicians and ground staff." },
  { icon: "delivery", title: "Riders & Delivery", description: "Fleet coordinators, motorbike riders and couriers." },
  { icon: "sports", title: "Sports & Fitness", description: "Coaches, trainers and fitness instructors." },
  { icon: "arts", title: "Entertainment & Arts", description: "Performers, artists and event staff." },
];

export const audiences = {
  candidates: {
    eyebrow: "For candidates",
    headline: "Your skills deserve opportunity.",
    description: "Whether you are starting out or bringing years of skilled experience, take the next step in your career.",
    points: ["Explore suitable roles.", "Understand recruitment requirements.", "Register your interest."],
    cta: { label: "Find Opportunities", href: portal.register },
  },
  employers: {
    eyebrow: "For employers",
    headline: "The right people make the difference.",
    description: "Access skilled, semi-skilled and support talent from across East Africa, for the Middle East and beyond.",
    points: ["Discuss workforce requirements.", "Source suitable candidates.", "Build recruitment partnerships."],
    cta: { label: "Hire Talent", href: "#contact" },
  },
} as const;

export const processSteps = [
  { title: "Connect", description: "Candidates submit their profiles and career interests." },
  { title: "Discover", description: "Explore opportunities that align with their experience and qualifications." },
  { title: "Match", description: "Suitable candidates are assessed and introduced to relevant employers." },
  { title: "Progress", description: "Navigate the recruitment and employment process with clear communication." },
];

export const pillars = [
  { title: "People-first approach", description: "Every candidate is an individual with ambitions, skills and a future." },
  { title: "Transparent processes", description: "Clear communication about requirements, expectations and recruitment stages." },
  { title: "Cross-border focus", description: "A recruitment model connecting East African talent with opportunities in the Middle East and beyond." },
  { title: "Responsible recruitment", description: "Respect for candidates, ethical practices and transparent employment information." },
];
