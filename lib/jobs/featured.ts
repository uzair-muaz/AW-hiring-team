import { cacheLife } from "next/cache";

export type FeaturedJob = {
  slug: string;
  title: string;
  category: string;
  /** City and country, or whichever of them the job has. Empty when it has neither. */
  location: string;
  /** Employment type in plain words, such as "Full time". */
  type: string;
};

const sentence = (value: string) => {
  const words = value.replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/**
 * The newest published vacancies still open for applications, for the landing page.
 *
 * It is switched on with LANDING_JOBS=on, and returns nothing otherwise. The switch exists
 * because a development database is usually seeded with sample jobs, and the public page must
 * never show a vacancy that is not real. Turn it on once the portal holds genuine roles.
 *
 * The result is cached for a few minutes, so the landing page stays static and a newly
 * published role appears shortly after. If the database cannot be reached the page simply
 * shows its registration panel.
 */
export async function getFeaturedJobs(limit = 4): Promise<FeaturedJob[]> {
  "use cache";
  cacheLife("minutes");

  if (process.env.LANDING_JOBS !== "on") return [];
  try {
    const [{ db }, { jobs }, { and, desc, eq, isNull, or, sql }] = await Promise.all([
      import("@/lib/db"),
      import("@/lib/db/schema"),
      import("drizzle-orm"),
    ]);
    const rows = await db
      .select({
        slug: jobs.slug,
        title: jobs.title,
        category: jobs.category,
        city: jobs.city,
        country: jobs.country,
        employmentType: jobs.employmentType,
      })
      .from(jobs)
      .where(and(eq(jobs.status, "published"), or(isNull(jobs.applicationDeadline), sql`${jobs.applicationDeadline} > now()`)))
      .orderBy(desc(jobs.publishedAt))
      .limit(limit);
    return rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      category: row.category,
      location: [row.city, row.country].filter(Boolean).join(", "),
      type: sentence(row.employmentType),
    }));
  } catch {
    return [];
  }
}
