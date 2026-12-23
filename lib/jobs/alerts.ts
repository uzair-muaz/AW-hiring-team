import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { jobs, notifications, savedSearches } from "@/lib/db/schema";

type AlertJob = typeof jobs.$inferSelect;

export async function notifySavedSearches(job: AlertJob) {
  if (job.status !== "published") return;
  const searches = await db.select().from(savedSearches);
  const haystack = `${job.title} ${job.description} ${(job.tags ?? []).join(" ")}`.toLowerCase();

  const matches = searches.filter((search) => {
    const filters = search.filters ?? {};
    const query = (filters.q ?? "").trim().toLowerCase();
    if (query && !haystack.includes(query)) return false;
    if (filters.category && filters.category.toLowerCase() !== job.category.toLowerCase()) {
      return false;
    }
    if (filters.workMode && filters.workMode !== job.workMode) return false;
    if (filters.remoteOnly && job.workMode !== "remote") return false;
    if (filters.shift && filters.shift !== job.shift) return false;
    if (filters.hiringThisWeek && !job.hiringThisWeek) return false;
    if (!query && !filters.category && !filters.workMode && !filters.remoteOnly && !filters.shift && !filters.hiringThisWeek) return false;
    return search.userId !== job.createdById;
  });

  if (matches.length === 0) return;
  await db.insert(notifications).values(
    matches.map((search) => ({
      userId: search.userId,
      title: "A new role matches your job alert",
      body: `${job.title} matches “${search.name}”.`,
      href: `/dashboard/jobs/${job.slug}`,
    })),
  );
}

export async function jobBySlug(slug: string) {
  const [job] = await db.select().from(jobs).where(eq(jobs.slug, slug)).limit(1);
  return job;
}