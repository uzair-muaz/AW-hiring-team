import { and, desc, eq, inArray, isNotNull } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { db } from "@/lib/db";
import { jobs, type Job } from "@/lib/db/schema";
import { publicJobsEnabled } from "@/lib/features";
import { formatDate, formatPay } from "@/lib/format";
import { EMPLOYMENT_LABEL, SHIFT_LABEL } from "@/lib/forms/schemas";
import { provisionRows } from "@/lib/jobs/provisions";
import { jobReference } from "@/lib/jobs/reference";

const DAY = 86_400_000;

/** A published job as a visitor without an account sees it in a list. */
export type PublicJob = {
  slug: string;
  title: string;
  companyName: string;
  category: string;
  city: string | null;
  location: string;
  type: string;
  /** Null when the employer has not stated it: the page then leaves it out. */
  pay: string | null;
  summary: string;
  experienceNone: boolean;
  /** The employer has confirmed that it provides accommodation. */
  housing: boolean;
  /** From real dates only: published in the last 7 days, or closing in the next 7. */
  badge: "New" | "Closing soon" | null;
  /** What the job list sorts by. Pay is monthly in the portal's data; null sorts last. */
  sort: { pay: number | null; closes: number | null };
  posted: string | null;
  closes: string | null;
};

export type PublicJobDetail = PublicJob & {
  reference: string;
  accepting: boolean;
  description: string[];
  requirements: string[];
  provisions: ReturnType<typeof provisionRows>;
  benefits: string[];
  area: string | null;
  workplace: string | null;
  shift: string | null;
  hours: number | null;
  positions: number;
  contractLength: string | null;
  licence: string | null;
  updated: string;
  /** Raw values for the structured data search engines read. */
  data: {
    publishedAt: string | null;
    deadline: string | null;
    country: string;
    employmentType: string;
    salaryMin: number | null;
    salaryMax: number | null;
    currency: string | null;
    payUnit: string;
  };
};

/** Jobs posted from the portal hold the country's code; the demo data holds its name. */
const countryName = (value: string | null) => (value === "AE" ? "United Arab Emirates" : (value ?? ""));
const lines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);

/** The first sentence or two of the description, cut at a word. */
function summarise(text: string, max = 150) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  const sentence = cut.lastIndexOf(". ");
  return sentence > 70 ? cut.slice(0, sentence + 1) : `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "")}…`;
}

/** The top of the range as a month's pay, so hourly and monthly roles can be put in order. */
function monthlyPay(job: Job) {
  const top = job.salaryMax ?? job.salaryMin;
  if (top == null) return null;
  const perMonth: Record<string, number> = { hour: 208, week: 4.33, year: 1 / 12 };
  return top * (perMonth[job.payUnit] ?? 1);
}

function toPublicJob(job: Job, now: number): PublicJob {
  const closesIn = job.applicationDeadline ? job.applicationDeadline.getTime() - now : null;
  return {
    slug: job.slug,
    title: job.title,
    companyName: job.companyName,
    category: job.category,
    city: job.city,
    location: [job.city, countryName(job.country)].filter(Boolean).join(", ") || "Location to be confirmed",
    type: EMPLOYMENT_LABEL[job.employmentType] ?? job.employmentType,
    pay: formatPay(job),
    summary: summarise(job.description),
    experienceNone: job.experienceNone,
    housing: job.provisions.accommodation === "yes",
    badge: closesIn !== null && closesIn <= 7 * DAY ? "Closing soon" : job.publishedAt && now - job.publishedAt.getTime() <= 7 * DAY ? "New" : null,
    posted: job.publishedAt ? formatDate(job.publishedAt.toISOString()) : null,
    closes: job.applicationDeadline ? formatDate(job.applicationDeadline.toISOString()) : null,
    sort: { pay: monthlyPay(job), closes: job.applicationDeadline?.getTime() ?? null },
  };
}

const isOpen = (job: Job, now: number) => job.status === "published" && (!job.applicationDeadline || job.applicationDeadline.getTime() > now);

/** Cached for a few minutes, so the public pages stay fast and a new job appears shortly after it is published. */
async function loadOpenJobs(): Promise<PublicJob[]> {
  "use cache";
  cacheLife("minutes");
  const now = Date.now();
  const rows = await db.select().from(jobs).where(eq(jobs.status, "published")).orderBy(desc(jobs.publishedAt)).limit(300);
  return rows.filter((job) => isOpen(job, now)).map((job) => toPublicJob(job, now));
}

async function loadJob(slug: string): Promise<PublicJobDetail | null> {
  "use cache";
  cacheLife("minutes");
  const now = Date.now();
  // A job that was public and has closed keeps its page, so a shared link still explains itself.
  const [job] = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.slug, slug), inArray(jobs.status, ["published", "closed"]), isNotNull(jobs.publishedAt)))
    .limit(1);
  if (!job) return null;
  return {
    ...toPublicJob(job, now),
    reference: jobReference(job.id),
    accepting: isOpen(job, now),
    description: job.description.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean),
    requirements: lines(job.requirements),
    provisions: provisionRows(job.provisions, job.benefits),
    benefits: lines(job.benefits),
    area: job.neighborhood,
    workplace: job.siteName,
    shift: job.shift ? (SHIFT_LABEL[job.shift] ?? job.shift) : null,
    hours: job.hoursPerWeek,
    positions: job.headcount,
    contractLength: job.contractLength,
    licence: job.licenseNote,
    updated: formatDate(job.updatedAt.toISOString()),
    data: {
      publishedAt: job.publishedAt?.toISOString() ?? null,
      deadline: job.applicationDeadline?.toISOString() ?? null,
      country: job.country ?? "AE",
      employmentType: job.employmentType,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      currency: job.salaryCurrency,
      payUnit: job.payUnit,
    },
  };
}

/** Every role open to applications, newest first. Null when the list could not be read just now. */
export async function getOpenJobs(): Promise<PublicJob[] | null> {
  if (!publicJobsEnabled()) return [];
  try {
    return await loadOpenJobs();
  } catch (error) {
    console.error("Public jobs could not be read", error instanceof Error ? error.message : error);
    return null;
  }
}

/** One role, open or closed. Null when there is no such public role; "failed" when it could not be read just now. */
export async function getPublicJob(slug: string): Promise<PublicJobDetail | null | "failed"> {
  if (!publicJobsEnabled()) return null;
  try {
    return await loadJob(slug);
  } catch (error) {
    console.error("Public job could not be read", error instanceof Error ? error.message : error);
    return "failed";
  }
}
