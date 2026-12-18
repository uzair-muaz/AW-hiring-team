import { hashPassword } from "../lib/auth/password";
import { db } from "../lib/db";
import {
  applicationStatusEvents,
  applications,
  jobViews,
  jobs,
  notifications,
  savedJobs,
  searchEvents,
  userPreferences,
  userProfiles,
  users,
} from "../lib/db/schema";
import { and, eq, like } from "drizzle-orm";

const PASSWORD = "password123";
const ADMIN_EMAIL = process.env.INITIAL_ADMIN_EMAIL ?? "admin@agency.local";

type WorkMode = "remote" | "hybrid" | "onsite";
type Employment = "full_time" | "part_time" | "contract" | "internship";

const catalog: Array<{
  slug: string;
  title: string;
  company: string;
  category: string;
  tags: string[];
  city: string;
  region: string;
  lat: number;
  lng: number;
  workMode: WorkMode;
  employment: Employment;
  salaryMin: number;
  salaryMax: number;
  daysAgo: number;
  description: string;
}> = [
  {
    slug: "seed-staff-frontend-sf",
    title: "Staff Frontend Engineer",
    company: "Northline Health",
    category: "Engineering",
    tags: ["TypeScript", "React", "Next.js"],
    city: "San Francisco",
    region: "CA",
    lat: 37.7749,
    lng: -122.4194,
    workMode: "hybrid",
    employment: "full_time",
    salaryMin: 190000,
    salaryMax: 230000,
    daysAgo: 2,
    description:
      "Lead the patient-portal frontend for a Series C health company. You will own design-system decisions, mentor three engineers, and ship accessibility work that actually gets measured.",
  },
  {
    slug: "seed-backend-payments-remote",
    title: "Backend Engineer, Payments",
    company: "Ledger & Co",
    category: "Engineering",
    tags: ["Go", "PostgreSQL", "Kafka"],
    city: "Remote",
    region: "US",
    lat: 37.7749,
    lng: -122.4194,
    workMode: "remote",
    employment: "full_time",
    salaryMin: 160000,
    salaryMax: 200000,
    daysAgo: 1,
    description:
      "Build settlement pipelines that move money between banks without waking anyone up at 2am. Strong SQL and idempotency instincts required.",
  },
  {
    slug: "seed-product-designer-oakland",
    title: "Product Designer",
    company: "Harbor Studio",
    category: "Design",
    tags: ["Figma", "Research", "Design systems"],
    city: "Oakland",
    region: "CA",
    lat: 37.8044,
    lng: -122.2712,
    workMode: "hybrid",
    employment: "full_time",
    salaryMin: 140000,
    salaryMax: 170000,
    daysAgo: 5,
    description:
      "Design hiring tools used by recruiters who live in the product all day. You will run weekly research with agency staff and ship flows, not decks.",
  },
  {
    slug: "seed-data-analyst-nyc",
    title: "Data Analyst",
    company: "Metro Retail Group",
    category: "Data",
    tags: ["SQL", "dbt", "Looker"],
    city: "New York",
    region: "NY",
    lat: 40.7128,
    lng: -74.006,
    workMode: "onsite",
    employment: "full_time",
    salaryMin: 110000,
    salaryMax: 140000,
    daysAgo: 8,
    description:
      "Own weekly merchandising dashboards and the definitions behind them. You will sit with store ops, not just the data team.",
  },
  {
    slug: "seed-recruiter-coordinator",
    title: "Recruiting Coordinator",
    company: "Hiring Agency",
    category: "Operations",
    tags: ["Scheduling", "ATS", "Candidate experience"],
    city: "Austin",
    region: "TX",
    lat: 30.2672,
    lng: -97.7431,
    workMode: "hybrid",
    employment: "full_time",
    salaryMin: 70000,
    salaryMax: 90000,
    daysAgo: 3,
    description:
      "Keep interview loops moving for a boutique agency. You will own calendar hygiene, candidate updates, and the tone of every rejection note.",
  },
  {
    slug: "seed-ml-engineer-seattle",
    title: "Machine Learning Engineer",
    company: "Fjord Labs",
    category: "Engineering",
    tags: ["Python", "PyTorch", "Feature stores"],
    city: "Seattle",
    region: "WA",
    lat: 47.6062,
    lng: -122.3321,
    workMode: "hybrid",
    employment: "full_time",
    salaryMin: 180000,
    salaryMax: 220000,
    daysAgo: 4,
    description:
      "Ship ranking models for a job marketplace. You will work with retrieval engineers and care about offline/online metric gaps.",
  },
  {
    slug: "seed-ios-contractor",
    title: "iOS Engineer (Contract)",
    company: "Fieldnote",
    category: "Engineering",
    tags: ["Swift", "SwiftUI"],
    city: "Remote",
    region: "US",
    lat: 34.0522,
    lng: -118.2437,
    workMode: "remote",
    employment: "contract",
    salaryMin: 160000,
    salaryMax: 190000,
    daysAgo: 6,
    description:
      "Six-month contract to rebuild the offline capture flow in a field-research app. Comp is listed as an annualized range.",
  },
  {
    slug: "seed-customer-success-denver",
    title: "Customer Success Manager",
    company: "Brightpath",
    category: "Customer",
    tags: ["SaaS", "Onboarding", "QBRs"],
    city: "Denver",
    region: "CO",
    lat: 39.7392,
    lng: -104.9903,
    workMode: "hybrid",
    employment: "full_time",
    salaryMin: 95000,
    salaryMax: 120000,
    daysAgo: 9,
    description:
      "Own a book of mid-market customers after implementation. Travel is about one week a quarter.",
  },
  {
    slug: "seed-security-engineer",
    title: "Application Security Engineer",
    company: "Northline Health",
    category: "Engineering",
    tags: ["AppSec", "Threat modeling", "Go"],
    city: "Remote",
    region: "US",
    lat: 41.8781,
    lng: -87.6298,
    workMode: "remote",
    employment: "full_time",
    salaryMin: 170000,
    salaryMax: 210000,
    daysAgo: 0,
    description:
      "Review services that touch PHI. You will pair with product teams instead of filing tickets into a void.",
  },
  {
    slug: "seed-content-strategist",
    title: "Content Strategist",
    company: "Harbor Studio",
    category: "Marketing",
    tags: ["Editorial", "SEO", "B2B"],
    city: "Los Angeles",
    region: "CA",
    lat: 34.0522,
    lng: -118.2437,
    workMode: "hybrid",
    employment: "full_time",
    salaryMin: 105000,
    salaryMax: 135000,
    daysAgo: 12,
    description:
      "Plan the editorial calendar for a design studio that sells to hiring teams. Writing samples matter more than a portfolio of ads.",
  },
  {
    slug: "seed-devops-sanjose",
    title: "DevOps Engineer",
    company: "Ledger & Co",
    category: "Engineering",
    tags: ["Kubernetes", "AWS", "Terraform"],
    city: "San Jose",
    region: "CA",
    lat: 37.3382,
    lng: -121.8863,
    workMode: "onsite",
    employment: "full_time",
    salaryMin: 155000,
    salaryMax: 185000,
    daysAgo: 7,
    description:
      "Run the production cluster for a payments company that cannot miss a settlement window. On-call is one week in six.",
  },
  {
    slug: "seed-pm-fintech",
    title: "Product Manager, Fintech",
    company: "Ledger & Co",
    category: "Product",
    tags: ["Payments", "Roadmaps", "Compliance"],
    city: "Chicago",
    region: "IL",
    lat: 41.8781,
    lng: -87.6298,
    workMode: "hybrid",
    employment: "full_time",
    salaryMin: 150000,
    salaryMax: 180000,
    daysAgo: 3,
    description:
      "Own the merchant payouts surface. You will write specs that engineers can implement without a follow-up meeting.",
  },
  {
    slug: "seed-intern-data",
    title: "Data Internship, Summer",
    company: "Metro Retail Group",
    category: "Data",
    tags: ["SQL", "Python", "Internship"],
    city: "New York",
    region: "NY",
    lat: 40.758,
    lng: -73.9855,
    workMode: "onsite",
    employment: "internship",
    salaryMin: 72000,
    salaryMax: 90000,
    daysAgo: 1,
    description:
      "Twelve-week internship supporting the analytics team. Pay is listed as an annualized range. Return offer is real if the work is.",
  },
  {
    slug: "seed-nurse-recruiter",
    title: "Healthcare Recruiter",
    company: "Hiring Agency",
    category: "Operations",
    tags: ["Nursing", "Sourcing", "Outreach"],
    city: "Phoenix",
    region: "AZ",
    lat: 33.4484,
    lng: -112.074,
    workMode: "remote",
    employment: "full_time",
    salaryMin: 80000,
    salaryMax: 110000,
    daysAgo: 4,
    description:
      "Source registered nurses for hospital clients across the Southwest. Base plus placement bonus.",
  },
  {
    slug: "seed-closed-role",
    title: "Engineering Manager (Filled)",
    company: "Fjord Labs",
    category: "Engineering",
    tags: ["Management"],
    city: "Seattle",
    region: "WA",
    lat: 47.6062,
    lng: -122.3321,
    workMode: "hybrid",
    employment: "full_time",
    salaryMin: 200000,
    salaryMax: 240000,
    daysAgo: 20,
    description: "This role is closed and should not appear in candidate search.",
  },
];

async function upsertUser(input: {
  email: string;
  role: "admin" | "user";
  passwordHash: string;
  profile: {
    displayName: string;
    headline?: string;
    city: string;
    region: string;
    lat: number;
    lng: number;
    skills?: string[];
    yearsExperience?: number;
  };
  preferences?: {
    workModes: WorkMode[];
    employmentTypes: Employment[];
    categories: string[];
    salaryMin: number;
    salaryMax: number;
  };
}) {
  let [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, input.email))
    .limit(1);
  if (!user) {
    [user] = await db
      .insert(users)
      .values({
        email: input.email,
        passwordHash: input.passwordHash,
        role: input.role,
      })
      .returning();
  }
  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, user.id))
    .limit(1);
  if (!profile) {
    await db.insert(userProfiles).values({ userId: user.id, ...input.profile });
  }
  if (input.preferences) {
    const [prefs] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, user.id))
      .limit(1);
    if (!prefs) {
      await db.insert(userPreferences).values({
        userId: user.id,
        ...input.preferences,
      });
    }
  }
  return user;
}

async function main() {
  const passwordHash = await hashPassword(PASSWORD);

  const admin = await upsertUser({
    email: ADMIN_EMAIL,
    role: "admin",
    passwordHash,
    profile: {
      displayName: "Morgan Hale",
      headline: "Agency lead",
      city: "San Francisco",
      region: "CA",
      lat: 37.7749,
      lng: -122.4194,
    },
  });

  const alex = await upsertUser({
    email: "seeker@example.com",
    role: "user",
    passwordHash,
    profile: {
      displayName: "Alex Rivera",
      headline: "Full-stack engineer",
      city: "Oakland",
      region: "CA",
      lat: 37.8044,
      lng: -122.2712,
      skills: ["TypeScript", "React", "PostgreSQL", "Go"],
      yearsExperience: 6,
    },
    preferences: {
      workModes: ["remote", "hybrid"],
      employmentTypes: ["full_time"],
      categories: ["Engineering", "Product"],
      salaryMin: 150000,
      salaryMax: 200000,
    },
  });

  await upsertUser({
    email: "priya@example.com",
    role: "user",
    passwordHash,
    profile: {
      displayName: "Priya Shah",
      headline: "Product designer",
      city: "Oakland",
      region: "CA",
      lat: 37.8044,
      lng: -122.2712,
      skills: ["Figma", "Research"],
      yearsExperience: 4,
    },
    preferences: {
      workModes: ["hybrid"],
      employmentTypes: ["full_time"],
      categories: ["Design"],
      salaryMin: 130000,
      salaryMax: 170000,
    },
  });

  await upsertUser({
    email: "jordan@example.com",
    role: "user",
    passwordHash,
    profile: {
      displayName: "Jordan Ellis",
      headline: "Data analyst",
      city: "Brooklyn",
      region: "NY",
      lat: 40.6782,
      lng: -73.9442,
      skills: ["SQL", "dbt"],
      yearsExperience: 3,
    },
    preferences: {
      workModes: ["onsite", "hybrid"],
      employmentTypes: ["full_time"],
      categories: ["Data"],
      salaryMin: 100000,
      salaryMax: 140000,
    },
  });

  for (const job of catalog) {
    const publishedAt = new Date(Date.now() - job.daysAgo * 86400000);
    const status = job.slug === "seed-closed-role" ? "closed" : "published";
    const [existing] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.slug, job.slug))
      .limit(1);
    if (existing) continue;
    await db.insert(jobs).values({
      slug: job.slug,
      title: job.title,
      companyName: job.company,
      description: job.description,
      requirements:
        "Relevant experience in the listed tools. Clear writing. Authorized to work in the United States.",
      category: job.category,
      tags: job.tags,
      city: job.city,
      region: job.region,
      country: "US",
      lat: job.lat,
      lng: job.lng,
      workMode: job.workMode,
      employmentType: job.employment,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      salaryCurrency: "USD",
      status,
      publishedAt,
      createdById: admin.id,
    });
  }

  const [frontend] = await db
    .select()
    .from(jobs)
    .where(eq(jobs.slug, "seed-staff-frontend-sf"))
    .limit(1);
  const [payments] = await db
    .select()
    .from(jobs)
    .where(eq(jobs.slug, "seed-backend-payments-remote"))
    .limit(1);
  const [designer] = await db
    .select()
    .from(jobs)
    .where(eq(jobs.slug, "seed-product-designer-oakland"))
    .limit(1);

  if (frontend && payments && designer) {
    await ensureApplication(alex.id, frontend.id, "interview", [
      ["submitted", "Application received"],
      ["under_review", "Recruiter screen complete"],
      ["interview", "Onsite loop scheduled for next Tuesday"],
    ]);
    await ensureApplication(alex.id, payments.id, "submitted", [
      ["submitted", "Application received"],
    ]);
    await ensureApplication(alex.id, designer.id, "rejected", [
      ["submitted", "Application received"],
      ["under_review", "Portfolio reviewed"],
      ["rejected", "Role needs deeper visual systems work"],
    ]);

    const alreadySaved = await db
      .select()
      .from(savedJobs)
      .where(and(eq(savedJobs.userId, alex.id), eq(savedJobs.jobId, payments.id)))
      .limit(1);
    if (alreadySaved.length === 0) {
      await db.insert(savedJobs).values({ userId: alex.id, jobId: payments.id });
    }

    const views = await db
      .select()
      .from(jobViews)
      .where(eq(jobViews.userId, alex.id))
      .limit(1);
    if (views.length === 0) {
      await db.insert(jobViews).values([
        { userId: alex.id, jobId: frontend.id },
        { userId: alex.id, jobId: payments.id },
        { userId: alex.id, jobId: designer.id },
      ]);
      await db.insert(searchEvents).values({
        userId: alex.id,
        query: "react typescript",
        filters: { category: "Engineering" },
        resultCount: 6,
      });
    }

    const notes = await db
      .select()
      .from(notifications)
      .where(and(eq(notifications.userId, alex.id), like(notifications.title, "Application update")))
      .limit(1);
    if (notes.length === 0) {
      const [interviewApp] = await db
        .select()
        .from(applications)
        .where(
          and(eq(applications.userId, alex.id), eq(applications.jobId, frontend.id)),
        )
        .limit(1);
      if (interviewApp) {
        await db.insert(notifications).values({
          userId: alex.id,
          title: "Application update",
          body: "Staff Frontend Engineer is now interview.",
          href: `/dashboard/applications/${interviewApp.id}`,
        });
      }
    }
  }

  const published = await db
    .select({ id: jobs.id })
    .from(jobs)
    .where(eq(jobs.status, "published"));

  console.log("Seed complete.");
  console.log(`Published jobs: ${published.length}`);
  console.log(`Admin: ${ADMIN_EMAIL} / ${PASSWORD}`);
  console.log(`User:  seeker@example.com / ${PASSWORD}`);
  console.log("Also: priya@example.com, jordan@example.com / password123");
}

async function ensureApplication(
  userId: string,
  jobId: string,
  status: "submitted" | "interview" | "rejected",
  timeline: Array<["submitted" | "under_review" | "interview" | "rejected", string]>,
) {
  const [existing] = await db
    .select()
    .from(applications)
    .where(and(eq(applications.userId, userId), eq(applications.jobId, jobId)))
    .limit(1);
  if (existing) return;

  const [app] = await db
    .insert(applications)
    .values({ userId, jobId, status, coverNote: "Happy to walk through recent work." })
    .returning();

  let minutes = 0;
  for (const [step, note] of timeline) {
    await db.insert(applicationStatusEvents).values({
      applicationId: app.id,
      status: step,
      note,
      createdAt: new Date(Date.now() - (timeline.length - minutes) * 3600_000),
    });
    minutes += 1;
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });