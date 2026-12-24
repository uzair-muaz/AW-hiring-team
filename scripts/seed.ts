/**
 * Demo data for the AW-TEAM portal: UAE workforce roles and candidates from the countries AW-TEAM recruits in.
 *
 * Everything here is FICTIONAL and for demonstration only: the employers, the people, the phone
 * numbers and the vacancies. None of it is a real company, candidate or job offer.
 *
 *   npm run db:seed              adds the demo data to an empty database
 *   npm run db:seed -- --reset   removes all jobs, applications, alerts and the sample accounts, then rebuilds
 *
 * Every account signs in with the password below (or with SEED_PASSWORD, if that is set).
 *
 * This is for a local or demo database only. It refuses to run when NODE_ENV is "production" or
 * when DATABASE_URL points at a machine other than this one, unless ALLOW_DEMO_SEED=yes is set:
 * `--reset` deletes every job and application, and the accounts share one well-known password.
 */
import { hashPassword } from "../lib/auth/password";
import { db } from "../lib/db";
import {
  applicationAnswers,
  applicationStatusEvents,
  applications,
  employerEnquiries,
  interviews,
  jobQuestions,
  jobViews,
  jobs,
  notifications,
  offerReports,
  recruiterNotes,
  savedJobs,
  savedSearches,
  searchEvents,
  userPreferences,
  userProfiles,
  users,
} from "../lib/db/schema";
import { gulfToIso, type InterviewFormat, type InterviewResponse } from "../lib/forms/interview";
import type { Provisions } from "../lib/jobs/provisions";
import { eq, inArray, like } from "drizzle-orm";

const PASSWORD = process.env.SEED_PASSWORD?.trim() || "password123";
const ADMIN_EMAIL = process.env.INITIAL_ADMIN_EMAIL ?? "admin@agency.local";
const RESET = process.argv.includes("--reset");

const DAY = 86_400_000;
const HOUR = 3_600_000;
const ago = (days: number, hours = 0) => new Date(Date.now() - days * DAY - hours * HOUR);

/** A time in the Gulf that many days ahead, moved off the weekend. */
function gulfWorkday(inDays: number, time: string) {
  const date = new Date(Date.now() + inDays * DAY);
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6) date.setUTCDate(date.getUTCDate() + 1);
  return new Date(gulfToIso(date.toISOString().slice(0, 10), time));
}

const SECTOR = {
  hotels: "Hospitality & Hotels",
  restaurants: "Restaurants & Food Services",
  housekeeping: "Housekeeping & Cleaning",
  logistics: "Logistics & Warehousing",
  construction: "Construction & General Labour",
  facilities: "Facilities & Support Services",
} as const;

type Shift = "morning" | "afternoon" | "night" | "weekend" | "split";
type Status = "submitted" | "under_review" | "interview" | "offered" | "rejected" | "withdrawn";

/** What the demo employers provide. An item left out shows as "Not confirmed". */
const HOUSED: Provisions = { accommodation: "yes", transport: "yes", meals: "no", insurance: "yes" };
const HOUSED_FED: Provisions = { ...HOUSED, meals: "yes" };
const HOUSED_FLOWN: Provisions = { ...HOUSED, flight: "yes", homeLeave: "yes" };
/** Better paid roles where people find their own home. */
const OWN_HOME: Provisions = { accommodation: "no", transport: "no", meals: "no", insurance: "yes", flight: "yes" };

const PASSPORT_Q = "Do you hold a passport valid for at least 12 more months?";
const TRAVEL_Q = "How soon could you travel after an offer?";

// Jobs

type DemoJob = {
  slug: string;
  title: string;
  company: string;
  site: string;
  sector: string;
  tags: string[];
  city: "Dubai" | "Abu Dhabi";
  area: string;
  shift: Shift;
  hours: number;
  headcount: number;
  pay: [number, number];
  employment?: "full_time" | "contract";
  licence?: string;
  hiringNow?: boolean;
  noExperience?: boolean;
  status?: "published" | "draft" | "closed";
  daysAgo: number;
  deadlineInDays?: number;
  description: string;
  provides: Provisions;
  benefits?: string;
  requirements: string;
  contractLength?: string;
  questions?: string[];
};

const demoJobs: DemoJob[] = [
  // Hospitality & Hotels
  {
    slug: "aw-room-attendant-marsa-creek",
    title: "Room Attendant",
    company: "Marsa Creek Hotel",
    site: "Marsa Creek Hotel, 312 rooms",
    sector: SECTOR.hotels,
    tags: ["hotel", "housekeeping", "rooms", "guest-service"],
    city: "Dubai",
    area: "Deira",
    shift: "morning",
    hours: 48,
    headcount: 12,
    pay: [1500, 1800],
    employment: "contract",
    hiringNow: true,
    daysAgo: 3,
    description:
      "Clean and prepare 14 to 16 guest rooms a shift to the hotel's standard: beds, bathrooms, amenities and minibar checks. You work in a floor team with a supervisor and report maintenance faults and lost property the same day.",
    provides: HOUSED_FLOWN,
    requirements:
      "At least 1 year as a room attendant or housekeeper in a hotel, serviced apartment or guest house.\nBasic spoken English.\nAble to stand, bend and lift through a full shift.\nAvailable six days a week.",
    contractLength: "2 years",
    questions: ["How many years have you worked in hotel housekeeping?", PASSPORT_Q, TRAVEL_Q],
  },
  {
    slug: "aw-front-desk-agent-corniche-gardens",
    title: "Front Desk Agent",
    company: "Corniche Gardens Hotel",
    site: "Corniche Gardens Hotel",
    sector: SECTOR.hotels,
    tags: ["hotel", "front-office", "reception", "guest-service", "english"],
    city: "Abu Dhabi",
    area: "Corniche",
    shift: "split",
    hours: 48,
    headcount: 4,
    pay: [3000, 3800],
    employment: "contract",
    daysAgo: 6,
    description:
      "Welcome guests, check them in and out, take payments and answer questions at the desk and by phone. Shifts rotate between morning, afternoon and night across the month.",
    provides: OWN_HOME,
    requirements:
      "2 years on a hotel front desk or in guest relations.\nFluent English; Arabic or French is an advantage.\nComfortable with a property management system such as Opera.\nA diploma in hospitality is an advantage, not a requirement.",
    questions: ["Which property management systems have you used?", PASSPORT_Q],
  },
  {
    slug: "aw-bell-attendant-palm-court",
    title: "Bell Attendant",
    company: "Palm Court Residences",
    site: "Palm Court Residences",
    sector: SECTOR.hotels,
    tags: ["hotel", "front-office", "guest-service", "luggage"],
    city: "Dubai",
    area: "Dubai Marina",
    shift: "afternoon",
    hours: 48,
    headcount: 3,
    pay: [1600, 2000],
    noExperience: true,
    daysAgo: 9,
    description:
      "Greet guests at the entrance, handle luggage, escort guests to their apartments and help the concierge with deliveries and transport requests.",
    provides: HOUSED,
    requirements:
      "No hotel experience needed: training is given on site.\nConversational English.\nPolite, well presented and comfortable on your feet for a full shift.",
  },
  {
    slug: "aw-laundry-attendant-marsa-creek",
    title: "Laundry Attendant",
    company: "Marsa Creek Hotel",
    site: "Marsa Creek Hotel, central laundry",
    sector: SECTOR.hotels,
    tags: ["hotel", "laundry", "housekeeping", "linen"],
    city: "Dubai",
    area: "Deira",
    shift: "night",
    hours: 48,
    headcount: 5,
    pay: [1300, 1600],
    noExperience: true,
    hiringNow: true,
    daysAgo: 2,
    description:
      "Sort, wash, press and fold hotel linen and guest laundry in the central laundry. You operate washer-extractors, tumble dryers and a flatwork ironer after training.",
    provides: HOUSED,
    requirements:
      "Experience in a hotel or commercial laundry is an advantage.\nAble to work nights in a warm environment.\nBasic English for safety instructions.",
  },

  // Restaurants & Food Services
  {
    slug: "aw-commis-chef-saffron-table",
    title: "Commis Chef",
    company: "Saffron Table Restaurants",
    site: "Saffron Table, Downtown kitchen",
    sector: SECTOR.restaurants,
    tags: ["kitchen", "chef", "food-prep", "restaurant"],
    city: "Dubai",
    area: "Downtown Dubai",
    shift: "split",
    hours: 54,
    headcount: 6,
    pay: [1800, 2400],
    employment: "contract",
    licence: "Basic food hygiene certificate (training arranged if you do not hold one)",
    hiringNow: true,
    daysAgo: 1,
    description:
      "Prepare mise en place for the hot and cold sections, cook to the recipe cards during service and keep your station clean and labelled. You report to the chef de partie.",
    provides: HOUSED_FED,
    requirements:
      "2 years in a restaurant or hotel kitchen.\nKnife skills and knowledge of basic food safety.\nAble to work split shifts, weekends and public holidays.",
    questions: ["Which kitchen sections have you worked on?", PASSPORT_Q, TRAVEL_Q],
  },
  {
    slug: "aw-waiter-waitress-saffron-table",
    title: "Waiter / Waitress",
    company: "Saffron Table Restaurants",
    site: "Saffron Table, Jumeirah",
    sector: SECTOR.restaurants,
    tags: ["restaurant", "service", "waiter", "guest-service", "english"],
    city: "Dubai",
    area: "Jumeirah",
    shift: "afternoon",
    hours: 54,
    headcount: 8,
    pay: [1800, 2300],
    daysAgo: 5,
    description:
      "Take orders, serve food and drinks and look after a section of six to eight tables through lunch and dinner service. Service charge is shared among the team on top of the salary.",
    provides: HOUSED,
    requirements:
      "1 year of table service in a restaurant, café or hotel.\nGood spoken English.\nFriendly, quick and steady under pressure.",
    questions: ["Describe the busiest restaurant you have worked in.", PASSPORT_Q],
  },
  {
    slug: "aw-barista-blue-dhow",
    title: "Barista",
    company: "Blue Dhow Coffee",
    site: "Blue Dhow Coffee, Reem Island",
    sector: SECTOR.restaurants,
    tags: ["cafe", "barista", "coffee", "service", "english"],
    city: "Abu Dhabi",
    area: "Al Reem Island",
    shift: "morning",
    hours: 48,
    headcount: 4,
    pay: [2200, 2800],
    daysAgo: 8,
    description:
      "Make espresso-based drinks to the café's recipes, run the till and keep the bar clean and stocked. You open the café with one colleague on morning shifts.",
    provides: OWN_HOME,
    requirements:
      "1 year as a barista on a commercial espresso machine.\nGood spoken English.\nLatte art is an advantage.",
  },
  {
    slug: "aw-kitchen-steward-blue-dhow-catering",
    title: "Kitchen Steward",
    company: "Blue Dhow Catering",
    site: "Blue Dhow central kitchen",
    sector: SECTOR.restaurants,
    tags: ["kitchen", "steward", "dishwashing", "cleaning"],
    city: "Abu Dhabi",
    area: "Mussafah",
    shift: "night",
    hours: 48,
    headcount: 10,
    pay: [1200, 1500],
    noExperience: true,
    hiringNow: true,
    daysAgo: 4,
    description:
      "Wash pots, pans and service equipment, keep the kitchen floors and walk-in fridges clean and move deliveries into storage. You work with a team of eight stewards on each shift.",
    provides: HOUSED_FED,
    requirements:
      "No experience needed.\nAble to lift up to 20 kg and work nights.\nBasic English for hygiene and safety instructions.",
    questions: [PASSPORT_Q],
  },

  // Housekeeping & Cleaning
  {
    slug: "aw-housekeeping-supervisor-palm-court",
    title: "Housekeeping Supervisor",
    company: "Palm Court Residences",
    site: "Palm Court Residences, 180 apartments",
    sector: SECTOR.housekeeping,
    tags: ["housekeeping", "supervisor", "rooms", "hotel", "team-lead"],
    city: "Dubai",
    area: "Dubai Marina",
    shift: "morning",
    hours: 48,
    headcount: 2,
    pay: [2800, 3400],
    employment: "contract",
    daysAgo: 7,
    description:
      "Lead a team of ten room attendants across four floors. You assign rooms, inspect them before release, order linen and supplies and train new starters.",
    provides: OWN_HOME,
    requirements:
      "3 years in hotel housekeeping, with at least 1 year leading a team.\nGood spoken and written English.\nConfident with room inspection standards and stock control.",
    questions: ["How many people have you supervised, and for how long?", PASSPORT_Q, TRAVEL_Q],
  },
  {
    slug: "aw-public-area-cleaner-sandstone",
    title: "Public Area Cleaner",
    company: "Sandstone Cleaning Services",
    site: "Shopping mall contract",
    sector: SECTOR.housekeeping,
    tags: ["cleaning", "housekeeping", "public-area", "mall"],
    city: "Dubai",
    area: "Al Barsha",
    shift: "afternoon",
    hours: 48,
    headcount: 20,
    pay: [1100, 1300],
    noExperience: true,
    hiringNow: true,
    daysAgo: 2,
    description:
      "Keep the mall's walkways, washrooms and food court clean through the trading day. You use floor scrubbers and cleaning chemicals after training and work in a zone team with a supervisor.",
    provides: HOUSED,
    requirements:
      "No experience needed.\nBasic English.\nReliable and comfortable working in a busy public place.",
    questions: [PASSPORT_Q, TRAVEL_Q],
  },
  {
    slug: "aw-residential-cleaner-sandstone",
    title: "Residential Cleaner",
    company: "Sandstone Cleaning Services",
    site: "Home cleaning teams, Abu Dhabi",
    sector: SECTOR.housekeeping,
    tags: ["cleaning", "housekeeping", "residential", "homes"],
    city: "Abu Dhabi",
    area: "Khalifa City",
    shift: "morning",
    hours: 48,
    headcount: 8,
    pay: [1400, 1700],
    daysAgo: 11,
    description:
      "Clean villas and apartments in teams of two, travelling between bookings in the company vehicle. Work includes dusting, floors, kitchens, bathrooms and ironing.",
    provides: HOUSED,
    requirements:
      "1 year of cleaning or housekeeping work.\nBasic spoken English, enough to speak with the customer.\nCareful with customers' homes and belongings.",
  },

  // Logistics & Warehousing
  {
    slug: "aw-warehouse-picker-harbour-gate",
    title: "Warehouse Picker / Packer",
    company: "Harbour Gate Logistics",
    site: "Jebel Ali distribution centre",
    sector: SECTOR.logistics,
    tags: ["warehouse", "picking", "packing", "logistics", "scanner"],
    city: "Dubai",
    area: "Jebel Ali",
    shift: "morning",
    hours: 54,
    headcount: 25,
    pay: [1500, 1900],
    noExperience: true,
    hiringNow: true,
    daysAgo: 1,
    description:
      "Pick customer orders with a handheld scanner, pack and label them and load them for dispatch. The site handles retail and e-commerce stock and runs two shifts.",
    provides: HOUSED,
    benefits: "Overtime pay above 48 hours a week.",
    requirements:
      "No experience needed; warehouse or shop experience is an advantage.\nAble to read English labels and numbers accurately.\nAble to lift up to 20 kg and walk through a full shift.",
    questions: [PASSPORT_Q, TRAVEL_Q],
  },
  {
    slug: "aw-forklift-operator-harbour-gate",
    title: "Forklift Operator",
    company: "Harbour Gate Logistics",
    site: "Jebel Ali distribution centre",
    sector: SECTOR.logistics,
    tags: ["warehouse", "forklift", "reach-truck", "logistics"],
    city: "Dubai",
    area: "Jebel Ali",
    shift: "night",
    hours: 54,
    headcount: 6,
    pay: [2300, 2900],
    employment: "contract",
    licence: "Forklift licence from your home country. A UAE licence is obtained after arrival.",
    daysAgo: 5,
    description:
      "Operate counterbalance and reach trucks to put away pallets, replenish pick faces and load trailers. You complete daily truck checks and follow the site's traffic plan.",
    provides: HOUSED_FLOWN,
    requirements:
      "3 years operating a forklift in a warehouse or yard.\nA valid forklift licence or certificate.\nBasic English and a clean safety record.",
    questions: ["Which forklift types have you operated, and for how many years?", PASSPORT_Q],
  },
  {
    slug: "aw-delivery-driver-desert-line",
    title: "Delivery Driver (Light Vehicle)",
    company: "Desert Line Logistics",
    site: "Al Quoz depot",
    sector: SECTOR.logistics,
    tags: ["driver", "delivery", "logistics", "van"],
    city: "Dubai",
    area: "Al Quoz",
    shift: "morning",
    hours: 54,
    headcount: 10,
    pay: [2600, 3400],
    licence: "Driving licence held for 3 years or more. The UAE licence is obtained after arrival.",
    daysAgo: 12,
    description:
      "Deliver parcels across Dubai in a company van, following a route on the driver app and collecting signatures. You load your own van at the depot each morning.",
    provides: HOUSED,
    requirements:
      "3 years of driving experience on a manual light vehicle.\nGood spoken English and able to read maps and addresses.\nA clean driving record.",
    questions: ["How many years have you held your driving licence?", PASSPORT_Q, TRAVEL_Q],
  },
  {
    slug: "aw-inventory-clerk-desert-line",
    title: "Inventory Clerk",
    company: "Desert Line Logistics",
    site: "Mussafah warehouse",
    sector: SECTOR.logistics,
    tags: ["warehouse", "inventory", "stock", "logistics", "computer"],
    city: "Abu Dhabi",
    area: "Mussafah",
    shift: "morning",
    hours: 48,
    headcount: 2,
    pay: [2400, 3000],
    daysAgo: 14,
    description:
      "Count stock, investigate differences and keep the warehouse system accurate. You run the daily cycle counts and prepare the weekly stock report for the warehouse manager.",
    provides: OWN_HOME,
    requirements:
      "2 years in stock control or warehouse administration.\nGood English and confident with spreadsheets.\nAccurate with numbers.",
  },

  // Construction & General Labour
  {
    slug: "aw-mason-khalij-build",
    title: "Mason",
    company: "Khalij Build Contracting",
    site: "Residential towers project",
    sector: SECTOR.construction,
    tags: ["construction", "mason", "blockwork", "site"],
    city: "Dubai",
    area: "Business Bay",
    shift: "morning",
    hours: 54,
    headcount: 30,
    pay: [1400, 1900],
    employment: "contract",
    hiringNow: true,
    daysAgo: 3,
    description:
      "Lay blockwork and plaster on a residential towers project, working from drawings under a foreman. Summer working hours follow the midday break rules on site.",
    provides: HOUSED_FLOWN,
    requirements:
      "3 years as a mason on building sites.\nAble to read simple drawings and levels.\nPhysically fit for outdoor work.",
    questions: ["What kind of projects have you worked on as a mason?", PASSPORT_Q, TRAVEL_Q],
  },
  {
    slug: "aw-steel-fixer-khalij-build",
    title: "Steel Fixer",
    company: "Khalij Build Contracting",
    site: "Residential towers project",
    sector: SECTOR.construction,
    tags: ["construction", "steel-fixer", "rebar", "site"],
    city: "Dubai",
    area: "Business Bay",
    shift: "morning",
    hours: 54,
    headcount: 20,
    pay: [1500, 2000],
    employment: "contract",
    daysAgo: 10,
    description:
      "Cut, bend and fix reinforcement steel for slabs, columns and walls to the bar bending schedule. You work in a gang of six under a charge hand.",
    provides: HOUSED_FLOWN,
    requirements:
      "2 years as a steel fixer.\nAble to read a bar bending schedule.\nComfortable working at height with a harness.",
  },
  {
    slug: "aw-general-helper-khalij-build",
    title: "General Site Helper",
    company: "Khalij Build Contracting",
    site: "Yas Island villas project",
    sector: SECTOR.construction,
    tags: ["construction", "helper", "labour", "site"],
    city: "Abu Dhabi",
    area: "Yas Island",
    shift: "morning",
    hours: 54,
    headcount: 40,
    pay: [1000, 1300],
    noExperience: true,
    hiringNow: true,
    daysAgo: 4,
    description:
      "Support the trades on a villas project: move materials, mix mortar, clear work areas and help with loading and unloading. A safety induction is given before you start on site.",
    provides: HOUSED_FLOWN,
    requirements:
      "No experience needed.\nPhysically fit for outdoor manual work.\nAble to follow safety instructions in basic English.",
    questions: [PASSPORT_Q],
  },

  // Facilities & Support Services
  {
    slug: "aw-maintenance-technician-bayline",
    title: "Maintenance Technician (Electrical)",
    company: "Bayline Facilities Management",
    site: "Commercial towers portfolio",
    sector: SECTOR.facilities,
    tags: ["facilities", "maintenance", "electrician", "technician"],
    city: "Dubai",
    area: "Business Bay",
    shift: "split",
    hours: 48,
    headcount: 5,
    pay: [2500, 3200],
    employment: "contract",
    licence: "Trade certificate or diploma in electrical installation",
    daysAgo: 6,
    description:
      "Carry out planned and reactive electrical maintenance in office towers: lighting, distribution boards, small power and basic fault finding. Shifts rotate and include an on-call rota.",
    provides: HOUSED,
    requirements:
      "4 years as an electrician in buildings or facilities maintenance.\nA trade certificate or diploma.\nBasic English for work orders and safety permits.",
    questions: ["Describe the electrical maintenance work you do now.", PASSPORT_Q, TRAVEL_Q],
  },
  {
    slug: "aw-security-officer-bayline",
    title: "Security Officer",
    company: "Bayline Facilities Management",
    site: "Residential community",
    sector: SECTOR.facilities,
    tags: ["facilities", "security", "guard", "access-control"],
    city: "Dubai",
    area: "Al Barsha",
    shift: "night",
    hours: 54,
    headcount: 12,
    pay: [2200, 2600],
    licence: "Security licensing course completed after arrival, arranged by the employer",
    daysAgo: 13,
    description:
      "Control access at the gate house, patrol the community, monitor CCTV and write the shift report. You work twelve-hour shifts on a rotating pattern.",
    provides: HOUSED_FLOWN,
    requirements:
      "1 year in security, the police or the armed forces is an advantage.\nGood spoken and written English.\nMinimum height and fitness standards apply for licensing.",
  },
  {
    slug: "aw-office-assistant-bayline",
    title: "Office Assistant",
    company: "Bayline Facilities Management",
    site: "Client offices, Al Reem Island",
    sector: SECTOR.facilities,
    tags: ["facilities", "office", "pantry", "support"],
    city: "Abu Dhabi",
    area: "Al Reem Island",
    shift: "morning",
    hours: 48,
    headcount: 6,
    pay: [1400, 1700],
    noExperience: true,
    daysAgo: 9,
    deadlineInDays: 10,
    description:
      "Look after the pantry and meeting rooms in a client's offices: prepare tea and coffee, set up rooms, receive deliveries and keep shared areas tidy.",
    provides: HOUSED,
    requirements:
      "No experience needed; office or hotel service experience is an advantage.\nConversational English.\nWell presented and discreet.",
  },

  // One draft and one closed role, so the recruiter list shows every state.
  {
    slug: "aw-pool-attendant-corniche-gardens",
    title: "Pool & Beach Attendant",
    company: "Corniche Gardens Hotel",
    site: "Corniche Gardens Hotel",
    sector: SECTOR.hotels,
    tags: ["hotel", "pool", "guest-service"],
    city: "Abu Dhabi",
    area: "Corniche",
    shift: "morning",
    hours: 48,
    headcount: 4,
    pay: [1600, 1900],
    status: "draft",
    daysAgo: 0,
    description:
      "Set up sun loungers and towels, serve guests around the pool and keep the pool deck clean and safe. Draft: waiting for the employer to confirm the start date.",
    provides: HOUSED,
    requirements: "Conversational English.\nAble to swim.\nHotel experience is an advantage.",
  },
  {
    slug: "aw-banquet-server-marsa-creek",
    title: "Banquet Server",
    company: "Marsa Creek Hotel",
    site: "Marsa Creek Hotel, events",
    sector: SECTOR.restaurants,
    tags: ["hotel", "banquet", "service", "events"],
    city: "Dubai",
    area: "Deira",
    shift: "weekend",
    hours: 48,
    headcount: 10,
    pay: [1500, 1800],
    status: "closed",
    daysAgo: 28,
    description:
      "Set up function rooms and serve food and drinks at weddings, conferences and banquets.",
    provides: HOUSED,
    requirements: "1 year in banqueting or restaurant service.\nBasic English.",
  },
];

const CITY: Record<DemoJob["city"], { lat: number; lng: number }> = {
  Dubai: { lat: 25.2048, lng: 55.2708 },
  "Abu Dhabi": { lat: 24.4539, lng: 54.3773 },
};

// People

type DemoUser = {
  email: string;
  name: string;
  headline: string;
  city: string;
  area: string;
  country: string;
  phone: string;
  languages: string[];
  skills: string[];
  years: number;
  sectors: string[];
  shifts: Shift[];
  pay: [number, number];
  joinedDaysAgo: number;
  /** "Your experience" on the profile, in the candidate's own words. */
  about: string;
};

/** An account that has only just registered: nothing on the profile and no applications. For trying the first-run experience. */
const NEWCOMER = { email: "newcomer@example.com", name: "Daniel Otieno" };

const candidates: DemoUser[] = [
  {
    email: "seeker@example.com",
    name: "Amina Wanjiru",
    headline: "Room attendant with 3 years in a Nairobi business hotel",
    city: "Nairobi",
    area: "Kasarani",
    country: "Kenya",
    phone: "+254 700 100 201",
    languages: ["English", "Swahili"],
    skills: ["Room cleaning", "Linen and laundry", "Guest service", "Stock checks"],
    years: 3,
    sectors: [SECTOR.housekeeping, SECTOR.hotels],
    shifts: ["morning", "afternoon"],
    pay: [1500, 2200],
    joinedDaysAgo: 21,
    about:
      "Three years as a room attendant at a 120-room business hotel in Nairobi, cleaning 14 to 16 rooms a shift to the hotel's checklist. I also cover the linen room and help train new attendants in their first week. I am looking for a housekeeping role in a hotel or serviced residence, and I am ready to relocate.",
  },
  {
    email: "joseph.okello@example.com",
    name: "Joseph Okello",
    headline: "Forklift operator, 5 years in a beverage distribution warehouse",
    city: "Kampala",
    area: "Nakawa",
    country: "Uganda",
    phone: "+256 700 100 202",
    languages: ["English", "Luganda", "Swahili"],
    skills: ["Counterbalance forklift", "Reach truck", "Pallet put-away", "Loading"],
    years: 5,
    sectors: [SECTOR.logistics],
    shifts: ["morning", "night"],
    pay: [2200, 3000],
    joinedDaysAgo: 18,
    about:
      "Five years in a beverage distribution warehouse in Kampala, the last three as a forklift operator on counterbalance and reach trucks. I load and unload trailers, put pallets away to 9 metres and do the daily truck checks. No lost-time incidents. I would like a warehouse role with night shifts available.",
  },
  {
    email: "neema.mushi@example.com",
    name: "Neema Mushi",
    headline: "Waitress and barista from a safari lodge in Arusha",
    city: "Arusha",
    area: "Njiro",
    country: "Tanzania",
    phone: "+255 700 100 203",
    languages: ["English", "Swahili"],
    skills: ["Table service", "Espresso bar", "Till and payments", "Upselling"],
    years: 2,
    sectors: [SECTOR.restaurants, SECTOR.hotels],
    shifts: ["morning", "afternoon", "weekend"],
    pay: [1800, 2600],
    joinedDaysAgo: 16,
    about:
      "Two years at a safari lodge outside Arusha, serving breakfast and dinner for up to 40 guests and running the coffee bar. I take orders in English and Swahili and know basic wine service. I want to grow in a busy restaurant or hotel outlet.",
  },
  {
    email: "jc.habimana@example.com",
    name: "Jean-Claude Habimana",
    headline: "Commis chef, 4 years on the hot section of a Kigali hotel",
    city: "Kigali",
    area: "Kicukiro",
    country: "Rwanda",
    phone: "+250 700 100 204",
    languages: ["French", "English", "Kinyarwanda"],
    skills: ["Hot section", "Grill", "Mise en place", "Food safety"],
    years: 4,
    sectors: [SECTOR.restaurants],
    shifts: ["afternoon", "night", "weekend"],
    pay: [1800, 2600],
    joinedDaysAgo: 15,
    about:
      "Four years in the kitchen of a Kigali hotel, now commis chef on the hot section. I prepare sauces, grill and sauté for a 90-cover restaurant and banqueting, and I hold a food safety certificate. I speak French, Kinyarwanda and working English.",
  },
  {
    email: "grace.achieng@example.com",
    name: "Grace Achieng",
    headline: "Front desk agent with a diploma in hospitality management",
    city: "Kisumu",
    area: "Milimani",
    country: "Kenya",
    phone: "+254 700 100 205",
    languages: ["English", "Swahili", "Luo"],
    skills: ["Check-in and check-out", "Opera PMS", "Reservations", "Cash handling"],
    years: 3,
    sectors: [SECTOR.hotels],
    shifts: ["morning", "afternoon", "night"],
    pay: [2800, 3800],
    joinedDaysAgo: 14,
    about:
      "Diploma in hospitality management and three years on the front desk of a lakeside hotel in Kisumu. I handle check-in and check-out, reservations by phone and email, and the end-of-shift cash report. I am comfortable with guests from many countries and with working shifts.",
  },
  {
    email: "emmanuel.ndayisenga@example.com",
    name: "Emmanuel Ndayisenga",
    headline: "Mason with 6 years on residential and school building sites",
    city: "Bujumbura",
    area: "Kinindo",
    country: "Burundi",
    phone: "+257 700 100 206",
    languages: ["French", "Kirundi", "Swahili"],
    skills: ["Blockwork", "Plastering", "Reading drawings", "Formwork"],
    years: 6,
    sectors: [SECTOR.construction],
    shifts: ["morning"],
    pay: [1400, 2000],
    joinedDaysAgo: 12,
    about:
      "Six years as a mason on houses and two school buildings in Bujumbura: block and brick laying, plastering and floor screeds, working from drawings. I have led a gang of four for the past two years. I am used to working outdoors in heat and to early starts.",
  },
  {
    email: "patrick.mukendi@example.com",
    name: "Patrick Mukendi",
    headline: "Building electrician, 7 years in maintenance for a mining contractor",
    city: "Lubumbashi",
    area: "Kampemba",
    country: "DR Congo",
    phone: "+243 700 100 207",
    languages: ["French", "Swahili", "English"],
    skills: ["Distribution boards", "Lighting", "Fault finding", "Planned maintenance"],
    years: 7,
    sectors: [SECTOR.facilities, SECTOR.construction],
    shifts: ["morning", "afternoon", "night"],
    pay: [2500, 3400],
    joinedDaysAgo: 11,
    about:
      "Seven years as a building electrician with a mining contractor in Lubumbashi. Planned and reactive maintenance on site power and lighting, distribution boards up to 400 A, and fault finding on motors and controls. Trade certificate, and I work to lock-out procedures.",
  },
  {
    email: "fatuma.hassan@example.com",
    name: "Fatuma Hassan",
    headline: "Cleaner at a Mombasa shopping centre for the past year",
    city: "Mombasa",
    area: "Nyali",
    country: "Kenya",
    phone: "+254 700 100 208",
    languages: ["Swahili", "English", "Arabic"],
    skills: ["Floor care", "Washroom cleaning", "Cleaning chemicals"],
    years: 1,
    sectors: [SECTOR.housekeeping, SECTOR.facilities],
    shifts: ["afternoon", "night"],
    pay: [1100, 1500],
    joinedDaysAgo: 9,
    about:
      "One year as a cleaner at a shopping centre in Mombasa, on the early shift. I clean public areas, washrooms and offices, use a floor scrubbing machine and follow the colour-coded cloth system. I am reliable, on time, and ready to learn hotel housekeeping.",
  },
  {
    email: "samuel.mwangi@example.com",
    name: "Samuel Mwangi",
    headline: "Delivery driver, 8 years on light vans across the Rift Valley",
    city: "Nakuru",
    area: "Lanet",
    country: "Kenya",
    phone: "+254 700 100 209",
    languages: ["English", "Swahili", "Kikuyu"],
    skills: ["Light vehicle driving", "Route planning", "Customer handover", "Vehicle checks"],
    years: 8,
    sectors: [SECTOR.logistics],
    shifts: ["morning", "afternoon"],
    pay: [2600, 3400],
    joinedDaysAgo: 8,
    about:
      "Eight years driving light vans for a wholesale distributor in Nakuru, delivering to shops across the Rift Valley. Clean licence. I plan my own routes, load the van, collect payment and keep the delivery notes in order. I am also willing to work as a warehouse picker or driver's assistant.",
  },
  {
    email: "aisha.nakato@example.com",
    name: "Aisha Nakato",
    headline: "School leaver looking for a first job in a kitchen or hotel",
    city: "Entebbe",
    area: "Kitoro",
    country: "Uganda",
    phone: "+256 700 100 210",
    languages: ["English", "Luganda"],
    skills: ["Kitchen cleaning", "Food preparation at home"],
    years: 0,
    sectors: [SECTOR.restaurants, SECTOR.housekeeping],
    shifts: ["night", "weekend"],
    pay: [1100, 1500],
    joinedDaysAgo: 4,
    about:
      "I finished secondary school last year and have helped in my aunt's canteen in Entebbe at weekends, preparing vegetables, washing up and serving. I have no formal work experience yet. I learn quickly and I am looking for a first job in a kitchen or hotel.",
  },
];

// Applications: [candidate email, job slug, applied days ago, the steps it has been through]

type Step = [status: Status, daysAgo: number, note: string];
type DemoApplication = {
  who: string;
  job: string;
  note?: string;
  steps: Step[];
  answers?: string[];
  recruiterNotes?: string[];
  /** For an application at the interview stage. The time is Gulf time. */
  interview?: { inDays: number; time: string; format: InterviewFormat; place?: string; details?: string; response?: InterviewResponse; note?: string };
};

const demoApplications: DemoApplication[] = [
  // Amina, the demo candidate: one of each stage.
  {
    who: "seeker@example.com",
    job: "aw-room-attendant-marsa-creek",
    note: "I clean 15 rooms a shift in my current hotel and I have trained two new attendants this year.",
    steps: [
      ["submitted", 2, "Application received"],
      ["under_review", 2, "Your application is with the recruitment team"],
      ["interview", 1, "Interview arranged"],
    ],
    interview: { inDays: 4, time: "11:00", format: "video", place: "https://meet.example.com/marsa-creek", details: "You will meet the hotel's executive housekeeper. It takes about 20 minutes. Have your passport details ready, and sit somewhere quiet with a good connection." },
    answers: ["3 years", "Yes, valid until 2031", "Within 30 days"],
    recruiterNotes: ["Strong references from her current hotel. Speaks clear English. Shortlisted for the employer."],
  },
  {
    who: "seeker@example.com",
    job: "aw-housekeeping-supervisor-palm-court",
    note: "I have covered for my supervisor during her leave and would like to move into a team lead role.",
    steps: [
      ["submitted", 5, "Application received"],
      ["under_review", 4, "Your application is with the recruitment team"],
    ],
    answers: ["I have led a floor team of 4 for 2 months", "Yes, valid until 2031", "Within 30 days"],
  },
  {
    who: "seeker@example.com",
    job: "aw-laundry-attendant-marsa-creek",
    steps: [["submitted", 0, "Application received"]],
  },
  {
    who: "seeker@example.com",
    job: "aw-waiter-waitress-saffron-table",
    steps: [
      ["submitted", 9, "Application received"],
      ["under_review", 8, "Your application is with the recruitment team"],
      ["rejected", 6, "The employer is looking for candidates with table service experience"],
    ],
    answers: ["I have not worked in a restaurant yet", "Yes, valid until 2031"],
  },

  // Room attendants: a full pipeline for the board.
  {
    who: "fatuma.hassan@example.com",
    job: "aw-room-attendant-marsa-creek",
    note: "I clean public areas now and want to move into hotel rooms.",
    steps: [
      ["submitted", 2, "Application received"],
      ["under_review", 1, "Your application is with the recruitment team"],
    ],
    answers: ["None in a hotel, 1 year in a shopping centre", "Yes", "Within 45 days"],
  },
  {
    who: "neema.mushi@example.com",
    job: "aw-room-attendant-marsa-creek",
    steps: [["submitted", 1, "Application received"]],
    answers: ["6 months at the lodge alongside restaurant work", "Yes", "Within 60 days"],
  },
  {
    who: "aisha.nakato@example.com",
    job: "aw-room-attendant-marsa-creek",
    steps: [
      ["submitted", 3, "Application received"],
      ["rejected", 2, "This role needs at least one year of housekeeping experience"],
    ],
    answers: ["No hotel experience yet", "Passport application in progress", "Within 90 days"],
  },
  {
    who: "grace.achieng@example.com",
    job: "aw-room-attendant-marsa-creek",
    steps: [
      ["submitted", 3, "Application received"],
      ["under_review", 2, "Your application is with the recruitment team"],
      ["interview", 2, "Interview arranged"],
      ["offered", 0, "The hotel has made an offer. We will call you to go through the terms."],
    ],
    answers: ["1 year before moving to the front desk", "Yes, valid until 2030", "Within 30 days"],
    recruiterNotes: ["Hotel liked her front desk background. Offer letter sent for review."],
  },

  // Front desk
  {
    who: "grace.achieng@example.com",
    job: "aw-front-desk-agent-corniche-gardens",
    note: "Three years on the front desk of a 90-room business hotel, including night audit.",
    steps: [
      ["submitted", 5, "Application received"],
      ["under_review", 4, "Your application is with the recruitment team"],
      ["interview", 1, "Interview arranged"],
    ],
    interview: { inDays: 5, time: "14:00", format: "video", place: "https://meet.example.com/corniche-gardens", details: "With the front office manager. Expect questions about night audit.", response: "confirmed" },
    answers: ["Opera PMS and a local system", "Yes, valid until 2030"],
    recruiterNotes: ["Confident on the phone screen. Night audit experience is a plus for the rotating pattern."],
  },
  {
    who: "neema.mushi@example.com",
    job: "aw-front-desk-agent-corniche-gardens",
    steps: [["submitted", 4, "Application received"]],
    answers: ["None yet, I have used a restaurant POS", "Yes"],
  },

  // Kitchen and service
  {
    who: "jc.habimana@example.com",
    job: "aw-commis-chef-saffron-table",
    note: "I run the grill at dinner service for up to 120 covers.",
    steps: [
      ["submitted", 1, "Application received"],
      ["under_review", 0, "Your application is with the recruitment team"],
    ],
    answers: ["Hot section and grill, some pastry cover", "Yes, valid until 2029", "Within 30 days"],
  },
  {
    who: "aisha.nakato@example.com",
    job: "aw-kitchen-steward-blue-dhow-catering",
    note: "This would be my first job. I am ready to work nights.",
    steps: [
      ["submitted", 3, "Application received"],
      ["under_review", 2, "Your application is with the recruitment team"],
      ["interview", 1, "Interview arranged"],
    ],
    interview: { inDays: 6, time: "12:30", format: "phone", place: "+971 4 000 0000", response: "confirmed" },
    answers: ["Passport application in progress"],
    recruiterNotes: ["Keen and available for nights. Check passport issue date before putting forward."],
  },
  {
    who: "neema.mushi@example.com",
    job: "aw-waiter-waitress-saffron-table",
    note: "I serve a 40-seat lodge restaurant and run the coffee bar at breakfast.",
    steps: [
      ["submitted", 4, "Application received"],
      ["under_review", 3, "Your application is with the recruitment team"],
      ["interview", 2, "Video interview with the restaurant manager"],
      ["offered", 0, "The restaurant has made an offer. We will call you to go through the terms."],
    ],
    answers: ["A lodge restaurant with 40 seats, full at dinner in high season", "Yes"],
  },
  {
    who: "neema.mushi@example.com",
    job: "aw-barista-blue-dhow",
    steps: [
      ["submitted", 7, "Application received"],
      ["withdrawn", 1, "Withdrawn by applicant"],
    ],
  },

  // Warehouse and drivers
  {
    who: "joseph.okello@example.com",
    job: "aw-forklift-operator-harbour-gate",
    note: "Five years on counterbalance and reach trucks, no incidents.",
    steps: [
      ["submitted", 4, "Application received"],
      ["under_review", 3, "Your application is with the recruitment team"],
      ["interview", 1, "Interview arranged"],
    ],
    interview: { inDays: 7, time: "10:00", format: "in_person", place: "Partner training centre, Kampala", details: "A short driving assessment on a reach truck, then the interview. Bring your licence.", response: "change_requested", note: "I work until 14:00 that week. Any day after 15:00 in Kampala is fine." },
    answers: ["Counterbalance 5 years, reach truck 3 years", "Yes, valid until 2032"],
    recruiterNotes: ["Licence copy received and checked. Employer wants a short video of him operating a reach truck."],
  },
  {
    who: "joseph.okello@example.com",
    job: "aw-warehouse-picker-harbour-gate",
    steps: [["submitted", 1, "Application received"]],
    answers: ["Yes, valid until 2032", "Within 30 days"],
  },
  {
    who: "samuel.mwangi@example.com",
    job: "aw-delivery-driver-desert-line",
    note: "Eight years on delivery routes with a clean record. I know how to use driver apps.",
    steps: [
      ["submitted", 6, "Application received"],
      ["under_review", 5, "Your application is with the recruitment team"],
    ],
    answers: ["12 years", "Yes, valid until 2028", "Within 45 days"],
  },
  {
    who: "samuel.mwangi@example.com",
    job: "aw-warehouse-picker-harbour-gate",
    steps: [["submitted", 0, "Application received"]],
    answers: ["Yes, valid until 2028", "Within 45 days"],
  },
  {
    who: "fatuma.hassan@example.com",
    job: "aw-public-area-cleaner-sandstone",
    note: "I do this work today in a shopping centre in Mombasa.",
    steps: [
      ["submitted", 2, "Application received"],
      ["under_review", 1, "Your application is with the recruitment team"],
      ["interview", 0, "Interview arranged"],
    ],
    interview: { inDays: 5, time: "10:30", format: "phone", place: "+971 4 000 0000" },
    answers: ["Yes", "Within 30 days"],
  },

  // Construction and facilities
  {
    who: "emmanuel.ndayisenga@example.com",
    job: "aw-mason-khalij-build",
    note: "Blockwork and plaster on three-storey housing and two schools.",
    steps: [
      ["submitted", 3, "Application received"],
      ["under_review", 2, "Your application is with the recruitment team"],
      ["interview", 1, "Interview arranged"],
    ],
    interview: { inDays: 8, time: "13:00", format: "in_person", place: "Partner training centre, Bujumbura", details: "A two-hour trade test in blockwork and plaster, then the interview.", response: "confirmed" },
    answers: ["Housing blocks and two school buildings", "Yes, valid until 2030", "Within 60 days"],
    recruiterNotes: ["Speaks French and Swahili; basic English only. Foreman on site speaks Swahili, so acceptable."],
  },
  {
    who: "emmanuel.ndayisenga@example.com",
    job: "aw-general-helper-khalij-build",
    steps: [["submitted", 3, "Application received"]],
    answers: ["Yes, valid until 2030"],
  },
  {
    who: "patrick.mukendi@example.com",
    job: "aw-maintenance-technician-bayline",
    note: "Seven years of planned and reactive maintenance, including distribution boards up to 400 A.",
    steps: [
      ["submitted", 5, "Application received"],
      ["under_review", 4, "Your application is with the recruitment team"],
      ["interview", 3, "Technical interview with the facilities manager"],
      ["offered", 1, "The employer has made an offer. We will call you to go through the terms."],
    ],
    answers: ["Planned maintenance and fault finding on site power and lighting", "Yes, valid until 2031", "Within 30 days"],
    recruiterNotes: ["Trade certificate verified.", "Offer accepted verbally. Waiting for signed copy."],
  },
];


const demoEnquiries = [
  {
    companyName: "Palm Court Residences",
    contactName: "Layla Haddad",
    email: "layla.haddad@palmcourt.example",
    country: "United Arab Emirates",
    industry: SECTOR.housekeeping,
    roles: "Room attendants, public area cleaners",
    headcount: 30,
    timeline: "In one to three months",
    message: "We open a second building in Deira in spring. We need people with at least one year of hotel housekeeping.\nAccommodation, transport and medical insurance are provided.",
    status: "new",
    createdAt: ago(0, 4),
  },
  {
    companyName: "Desert Line Logistics",
    contactName: "Omar Siddiqui",
    email: "omar.siddiqui@desertline.example",
    country: "United Arab Emirates",
    industry: SECTOR.logistics,
    roles: "Forklift operators, warehouse pickers",
    headcount: 15,
    timeline: "Within a month",
    message: "Forklift operators must hold a licence or be ready to take the test on arrival.",
    status: "contacted",
    createdAt: ago(3, 2),
  },
];

const demoReports = [
  {
    source: "A WhatsApp account called “AW TEAM Dubai office”",
    reference: "AWT-00000000",
    askedForMoney: true,
    details: "They offered me a hotel job at 4,500 AED and asked for 200 dollars for the visa before Friday. I could not find the job on your site.",
    reporterName: "Peter",
    reporterContact: "peter@example.com",
    status: "new",
    createdAt: ago(0, 7),
  },
  {
    source: "A page on Facebook that uses your logo",
    askedForMoney: false,
    details: "The page collects passport copies for “fast placement”. I did not send mine.",
    status: "checking",
    createdAt: ago(4, 3),
  },
];

async function reset() {
  // Jobs take their applications, questions, answers, notes, saves and views with them.
  await db.delete(jobs);
  await db.delete(notifications);
  await db.delete(savedSearches);
  await db.delete(searchEvents);
  const sampleEmails = [
    "priya@example.com",
    "jordan@example.com",
    NEWCOMER.email,
    ...candidates.map((candidate) => candidate.email),
  ];
  await db.delete(users).where(inArray(users.email, sampleEmails));
}

async function upsertUser(email: string, role: "admin" | "user", passwordHash: string, joined: Date) {
  let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    [user] = await db.insert(users).values({ email, passwordHash, role, createdAt: joined }).returning();
  }
  return user;
}

async function setProfile(
  userId: string,
  profile: Omit<typeof userProfiles.$inferInsert, "userId">,
  preferences: Omit<typeof userPreferences.$inferInsert, "userId">,
) {
  await db
    .insert(userProfiles)
    .values({ userId, ...profile })
    .onConflictDoUpdate({ target: userProfiles.userId, set: { ...profile, updatedAt: new Date() } });
  await db
    .insert(userPreferences)
    .values({ userId, ...preferences })
    .onConflictDoUpdate({ target: userPreferences.userId, set: preferences });
}

/** True when the database is on this machine: the only place demo data belongs by default. */
function databaseIsLocal(): boolean {
  try {
    const host = new URL(process.env.DATABASE_URL ?? "").hostname;
    return ["localhost", "127.0.0.1", "::1", "[::1]", "postgres", "db", "host.docker.internal"].includes(host);
  } catch {
    return false;
  }
}

async function main() {
  if (process.env.ALLOW_DEMO_SEED !== "yes" && (process.env.NODE_ENV === "production" || !databaseIsLocal())) {
    console.error(
      "Refusing to load demo data: this looks like a production or remote database.\n" +
        "The demo accounts share one well-known password, and --reset deletes every job and application.\n" +
        "If this really is a demo database, run it again with ALLOW_DEMO_SEED=yes (and set SEED_PASSWORD to a private password).",
    );
    process.exit(1);
  }

  const [existing] = await db.select({ id: jobs.id }).from(jobs).where(like(jobs.slug, "aw-%")).limit(1);
  if (existing && !RESET) {
    console.log("Demo data is already there. Run `npm run db:seed -- --reset` to rebuild it.");
    return;
  }
  if (RESET) await reset();

  const passwordHash = await hashPassword(PASSWORD);

  // Recruiter
  const admin = await upsertUser(ADMIN_EMAIL, "admin", passwordHash, ago(40));
  await setProfile(
    admin.id,
    {
      displayName: "Recruitment Desk",
      headline: "AW-TEAM recruitment team",
      city: "Dubai",
      region: null,
      country: "United Arab Emirates",
      lat: null,
      lng: null,
      skills: [],
      phone: null,
      neighborhood: null,
      languages: ["English"],
      yearsExperience: null,
    },
    { workModes: [], employmentTypes: [], categories: [], shifts: [], salaryMin: null, salaryMax: null, openToRelocate: false },
  );

  // Candidates
  const userId = new Map<string, string>();
  const person = new Map<string, DemoUser>();
  for (const candidate of candidates) {
    const user = await upsertUser(candidate.email, "user", passwordHash, ago(candidate.joinedDaysAgo));
    userId.set(candidate.email, user.id);
    person.set(candidate.email, candidate);
    await setProfile(
      user.id,
      {
        displayName: candidate.name,
        headline: candidate.headline,
        city: candidate.city,
        region: null,
        country: candidate.country,
        lat: null,
        lng: null,
        skills: candidate.skills,
        phone: candidate.phone,
        neighborhood: candidate.area,
        languages: candidate.languages,
        yearsExperience: candidate.years,
        about: candidate.about,
      },
      {
        workModes: ["onsite"],
        employmentTypes: ["full_time", "contract"],
        categories: candidate.sectors,
        shifts: candidate.shifts.filter((shift) => shift !== "split"),
        salaryMin: candidate.pay[0],
        salaryMax: candidate.pay[1],
        openToRelocate: true,
      },
    );
  }

  // Jobs
  const jobId = new Map<string, string>();
  const questionIds = new Map<string, string[]>();
  for (const job of demoJobs) {
    const status = job.status ?? "published";
    const spot = CITY[job.city];
    const published = status === "draft" ? null : ago(job.daysAgo, 3);
    const [row] = await db
      .insert(jobs)
      .values({
        slug: job.slug,
        title: job.title,
        description: job.description,
        requirements: job.requirements,
        provisions: job.provides,
        benefits: job.benefits ?? "",
        contractLength: job.contractLength ?? null,
        companyName: job.company,
        category: job.sector,
        tags: job.tags,
        city: job.city,
        region: job.city,
        country: "United Arab Emirates",
        lat: spot.lat,
        lng: spot.lng,
        workMode: "onsite",
        employmentType: job.employment ?? "full_time",
        salaryMin: job.pay[0],
        salaryMax: job.pay[1],
        salaryCurrency: "AED",
        payUnit: "month",
        shift: job.shift,
        hoursPerWeek: job.hours,
        headcount: job.headcount,
        neighborhood: job.area,
        siteName: job.site,
        licenseNote: job.licence ?? null,
        hiringThisWeek: job.hiringNow ?? false,
        experienceNone: job.noExperience ?? false,
        status,
        applicationDeadline: job.deadlineInDays ? new Date(Date.now() + job.deadlineInDays * DAY) : null,
        publishedAt: published,
        createdById: admin.id,
        createdAt: ago(job.daysAgo, 5),
        updatedAt: ago(Math.max(0, job.daysAgo - 1), 2),
      })
      .returning({ id: jobs.id });
    jobId.set(job.slug, row.id);

    if (job.questions?.length) {
      const rows = await db
        .insert(jobQuestions)
        .values(job.questions.map((prompt, position) => ({ jobId: row.id, prompt, required: true, position })))
        .returning({ id: jobQuestions.id, position: jobQuestions.position });
      questionIds.set(
        job.slug,
        rows.sort((a, b) => a.position - b.position).map((question) => question.id),
      );
    }
  }

  // Applications, each with its timeline, answers and recruiter notes
  const applicationId = new Map<string, string>();
  for (const item of demoApplications) {
    const candidate = person.get(item.who)!;
    const first = item.steps[0];
    const last = item.steps[item.steps.length - 1];
    const [application] = await db
      .insert(applications)
      .values({
        userId: userId.get(item.who)!,
        jobId: jobId.get(item.job)!,
        status: last[0],
        coverNote: item.note ?? null,
        phone: candidate.phone,
        neighborhood: `${candidate.area}, ${candidate.city}`,
        shifts: candidate.shifts.filter((shift) => shift !== "split"),
        createdAt: ago(first[1], 6),
        updatedAt: ago(last[1], item.steps.length > 1 ? 1 : 6),
      })
      .returning({ id: applications.id });
    applicationId.set(`${item.who}|${item.job}`, application.id);

    await db.insert(applicationStatusEvents).values(
      item.steps.map(([status, daysAgo, note], index) => ({
        applicationId: application.id,
        status,
        note,
        actorId: index === 0 || status === "withdrawn" ? userId.get(item.who)! : admin.id,
        // Later steps on the same day land later in the day.
        createdAt: ago(daysAgo, Math.max(1, 6 - index)),
      })),
    );

    const questions = questionIds.get(item.job) ?? [];
    const answers = (item.answers ?? []).slice(0, questions.length);
    if (answers.length > 0) {
      await db
        .insert(applicationAnswers)
        .values(answers.map((answer, index) => ({ applicationId: application.id, questionId: questions[index], answer })));
    }

    if (item.interview) {
      const { inDays, time, format, place, details, response = "pending", note } = item.interview;
      await db.insert(interviews).values({ applicationId: application.id, startsAt: gulfWorkday(inDays, time), format, place, details, response, responseNote: note });
    }

    if (item.recruiterNotes?.length) {
      await db.insert(recruiterNotes).values(
        item.recruiterNotes.map((body, index) => ({
          applicationId: application.id,
          authorId: admin.id,
          body,
          createdAt: ago(Math.max(0, last[1]), 3 - index),
        })),
      );
    }
  }

  // The demo candidate's saved jobs, saved searches, browsing history and inbox
  const amina = userId.get("seeker@example.com")!;
  await db.insert(savedJobs).values([
    { userId: amina, jobId: jobId.get("aw-residential-cleaner-sandstone")!, createdAt: ago(3) },
    { userId: amina, jobId: jobId.get("aw-bell-attendant-palm-court")!, createdAt: ago(1) },
  ]);
  await db.insert(savedJobs).values([
    { userId: userId.get("joseph.okello@example.com")!, jobId: jobId.get("aw-inventory-clerk-desert-line")!, createdAt: ago(2) },
    { userId: userId.get("jc.habimana@example.com")!, jobId: jobId.get("aw-kitchen-steward-blue-dhow-catering")!, createdAt: ago(1) },
  ]);

  await db.insert(savedSearches).values([
    { userId: amina, name: "Housekeeping roles in Dubai", filters: { q: "Dubai", category: SECTOR.housekeeping }, createdAt: ago(10) },
    { userId: amina, name: "Hotel roles, morning shift", filters: { category: SECTOR.hotels, shift: "morning" }, createdAt: ago(6) },
    { userId: userId.get("joseph.okello@example.com")!, name: "Forklift", filters: { q: "forklift" }, createdAt: ago(8) },
  ]);

  const viewed = [
    "aw-room-attendant-marsa-creek",
    "aw-housekeeping-supervisor-palm-court",
    "aw-laundry-attendant-marsa-creek",
    "aw-residential-cleaner-sandstone",
    "aw-public-area-cleaner-sandstone",
    "aw-bell-attendant-palm-court",
  ];
  await db.insert(jobViews).values(
    viewed.map((slug, index) => ({ userId: amina, jobId: jobId.get(slug)!, viewedAt: ago(0, index * 5 + 2) })),
  );
  await db.insert(searchEvents).values([
    { userId: amina, query: "room attendant", filters: { category: SECTOR.housekeeping }, resultCount: 3, createdAt: ago(2) },
    { userId: amina, query: "", filters: { category: SECTOR.hotels, shift: "morning" }, resultCount: 2, createdAt: ago(1) },
  ]);

  const tracker = (who: string, job: string) => `/dashboard/applications/${applicationId.get(`${who}|${job}`)}`;
  await db.insert(notifications).values([
    {
      userId: amina,
      title: "Interview arranged",
      body: "Room Attendant at Marsa Creek Hotel. Open it to see the time and confirm that you can attend.",
      href: tracker("seeker@example.com", "aw-room-attendant-marsa-creek"),
      createdAt: ago(1, 2),
    },
    {
      userId: amina,
      title: "A new role matches your job alert",
      body: "Laundry Attendant matches “Hotel roles, morning shift”.",
      href: "/dashboard/jobs/aw-laundry-attendant-marsa-creek",
      createdAt: ago(2, 1),
    },
    {
      userId: amina,
      title: "Application update",
      body: "Housekeeping Supervisor at Palm Court Residences is now under review.",
      href: tracker("seeker@example.com", "aw-housekeeping-supervisor-palm-court"),
      readAt: ago(3),
      createdAt: ago(4, 2),
    },
    {
      userId: amina,
      title: "Application update",
      body: "Waiter / Waitress at Saffron Table Restaurants: not selected this time.",
      href: tracker("seeker@example.com", "aw-waiter-waitress-saffron-table"),
      readAt: ago(5),
      createdAt: ago(6, 2),
    },
    {
      userId: admin.id,
      title: "New application",
      body: "Samuel Mwangi applied to Warehouse Picker / Packer.",
      href: "/dashboard/admin/jobs/aw-warehouse-picker-harbour-gate/board",
      createdAt: ago(0, 5),
    },
    {
      userId: admin.id,
      title: "New application",
      body: "Amina Wanjiru applied to Laundry Attendant.",
      href: "/dashboard/admin/jobs/aw-laundry-attendant-marsa-creek/board",
      createdAt: ago(0, 6),
    },
    {
      userId: admin.id,
      title: "New application",
      body: "Joseph Okello applied to Warehouse Picker / Packer.",
      href: "/dashboard/admin/jobs/aw-warehouse-picker-harbour-gate/board",
      readAt: ago(0, 20),
      createdAt: ago(1, 4),
    },
  ]);

  // What the employers page sends. Fictional companies, on addresses that can never exist.
  await db.delete(employerEnquiries).where(inArray(employerEnquiries.email, demoEnquiries.map((enquiry) => enquiry.email)));
  await db.insert(employerEnquiries).values(demoEnquiries);
  await db.delete(offerReports).where(inArray(offerReports.source, demoReports.map((report) => report.source)));
  await db.insert(offerReports).values(demoReports);

  // A brand-new account, exactly as registration leaves it: a name and nothing else.
  const newcomer = await upsertUser(NEWCOMER.email, "user", passwordHash, ago(0, 2));
  await db
    .insert(userProfiles)
    .values({ userId: newcomer.id, displayName: NEWCOMER.name })
    .onConflictDoNothing();
  await db.insert(userPreferences).values({ userId: newcomer.id }).onConflictDoNothing();

  console.log(
    `Seeded ${demoJobs.length} jobs, ${candidates.length} candidates and ${demoApplications.length} applications.\n` +
      `Recruiter: ${ADMIN_EMAIL}\n` +
      `Candidate with a full history: seeker@example.com\n` +
      `Candidate who has just registered: ${NEWCOMER.email}\n` +
      `Password for every account: ${process.env.SEED_PASSWORD ? "the value of SEED_PASSWORD" : PASSWORD}`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
