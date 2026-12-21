import type { JobListItem, UserMe } from "@/lib/types/api";

/**
 * Why a job is shown to this candidate, in the candidate's words. These mirror what the ranking
 * query in internal/search/search.go scores: preferred sector, shift availability and recency.
 */
export function matchReasons(
  job: JobListItem,
  me: UserMe | undefined,
  query?: string,
) {
  const reasons: string[] = [];
  const sectors = me?.preferences?.categories ?? [];
  const shifts = me?.preferences?.shifts ?? [];
  if (sectors.some((sector) => sector.toLowerCase() === job.category.toLowerCase())) {
    reasons.push("In a sector you chose");
  }
  if (job.shift && shifts.includes(job.shift)) {
    reasons.push(`Fits your ${job.shift} availability`);
  }
  const needle = query?.trim().toLowerCase();
  if (needle && job.title.toLowerCase().includes(needle)) {
    reasons.push("Title matches your search");
  }
  if (job.experienceNone && !me?.profile?.yearsExperience) {
    reasons.push("No experience required");
  }
  if (job.publishedAt) {
    const age = Date.now() - new Date(job.publishedAt).getTime();
    if (age < 7 * 24 * 60 * 60 * 1000) reasons.push("New this week");
  }
  return reasons.slice(0, 3);
}
