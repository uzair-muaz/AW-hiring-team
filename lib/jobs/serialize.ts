import type { interviews, Job } from "@/lib/db/schema";
import type { InterviewFormat, InterviewResponse } from "@/lib/forms/interview";
import type { Interview, JobDetail, JobListItem } from "@/lib/types/api";

export function toJobListItem(
  job: Job,
  extras?: Partial<Pick<JobListItem, "saved" | "applied" | "score" | "distanceKm">>,
): JobListItem {
  return {
    id: job.id,
    slug: job.slug,
    title: job.title,
    companyName: job.companyName,
    category: job.category,
    city: job.city,
    region: job.region,
    workMode: job.workMode,
    employmentType: job.employmentType,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryCurrency: job.salaryCurrency,
    payUnit: job.payUnit,
    shift: job.shift,
    hoursPerWeek: job.hoursPerWeek,
    headcount: job.headcount,
    neighborhood: job.neighborhood,
    siteName: job.siteName,
    licenseNote: job.licenseNote,
    hiringThisWeek: job.hiringThisWeek,
    experienceNone: job.experienceNone,
    publishedAt: job.publishedAt?.toISOString() ?? null,
    ...extras,
  };
}

export function toJobDetail(job: Job, extras?: Partial<JobListItem>): JobDetail {
  return {
    ...toJobListItem(job, extras),
    description: job.description,
    requirements: job.requirements,
    provisions: job.provisions,
    benefits: job.benefits,
    contractLength: job.contractLength,
    tags: job.tags ?? [],
    country: job.country,
    applicationDeadline: job.applicationDeadline?.toISOString() ?? null,
    status: job.status,
  };
}

export function toInterview(row: typeof interviews.$inferSelect | null | undefined): Interview | null {
  if (!row) return null;
  return {
    startsAt: row.startsAt.toISOString(),
    format: row.format as InterviewFormat,
    place: row.place,
    details: row.details,
    response: row.response as InterviewResponse,
    responseNote: row.responseNote,
  };
}
