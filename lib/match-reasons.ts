import type { JobListItem, UserMe } from "@/lib/types/api";

export function matchReasons(
  job: JobListItem,
  me: UserMe | undefined,
  query?: string,
) {
  const reasons: string[] = [];
  const categories = me?.preferences?.categories ?? [];
  const modes = me?.preferences?.workModes ?? [];
  if (categories.some((category) => category.toLowerCase() === job.category.toLowerCase())) {
    reasons.push("Matches a category you prefer");
  }
  if (modes.includes(job.workMode)) {
    reasons.push("Matches your work mode");
  }
  if (job.distanceKm != null && job.distanceKm <= 50) {
    reasons.push("Close to your location");
  }
  const needle = query?.trim().toLowerCase();
  if (needle && job.title.toLowerCase().includes(needle)) {
    reasons.push("Title matches your search");
  }
  if (job.publishedAt) {
    const age = Date.now() - new Date(job.publishedAt).getTime();
    if (age < 7 * 24 * 60 * 60 * 1000) reasons.push("Posted this week");
  }
  return reasons.slice(0, 3);
}