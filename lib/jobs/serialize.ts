import type { Job } from "@/lib/db/schema";
import type { JobDetail, JobListItem } from "@/lib/types/api";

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
    publishedAt: job.publishedAt?.toISOString() ?? null,
    ...extras,
  };
}

export function toJobDetail(job: Job, extras?: Partial<JobListItem>): JobDetail {
  return {
    ...toJobListItem(job, extras),
    description: job.description,
    requirements: job.requirements,
    tags: job.tags ?? [],
    country: job.country,
    applicationDeadline: job.applicationDeadline?.toISOString() ?? null,
    status: job.status,
  };
}