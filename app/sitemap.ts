import type { MetadataRoute } from "next";
import { getOpenJobs } from "@/lib/jobs/public";
import { indexing } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";

/** The public pages and every open role. Empty while the site is closed to search engines. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  if (!indexing || !base) return [];
  const jobs = (await getOpenJobs()) ?? [];
  return ["", "/jobs", "/employers", "/check-an-offer", "/privacy", "/terms", "/recruitment-policy", ...jobs.map((job) => `/jobs/${job.slug}`)].map((path) => ({ url: `${base}${path}` }));
}
