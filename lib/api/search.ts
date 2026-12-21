import type { JobListItem, JobSearchParams } from "@/lib/types/api";
import { apiFetch } from "@/lib/api/fetcher";

export function buildJobSearchUrl(params: JobSearchParams): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.category) sp.set("category", params.category);
  if (params.workMode) sp.set("workMode", params.workMode);
  if (params.employmentType) sp.set("employmentType", params.employmentType);
  if (params.remoteOnly) sp.set("remoteOnly", "true");
  if (params.shift) sp.set("shift", params.shift);
  if (params.hiringThisWeek) sp.set("hiringThisWeek", "true");
  if (params.lat != null) sp.set("lat", String(params.lat));
  if (params.lng != null) sp.set("lng", String(params.lng));
  if (params.radiusKm != null) sp.set("radiusKm", String(params.radiusKm));
  if (params.limit != null) sp.set("limit", String(params.limit));
  if (params.offset != null) sp.set("offset", String(params.offset));
  const qs = sp.toString();
  return `/api/search/jobs${qs ? `?${qs}` : ""}`;
}

export async function fetchJobSearch(params: JobSearchParams) {
  return apiFetch<{ jobs: JobListItem[]; hasMore: boolean }>(
    buildJobSearchUrl(params),
  );
}

export async function fetchRecommendations(limit = 12) {
  return apiFetch<{ jobs: JobListItem[] }>(
    `/api/jobs/recommendations?limit=${limit}`,
  );
}