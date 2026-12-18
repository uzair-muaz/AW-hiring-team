import { NextResponse } from "next/server";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { isNextResponse, requireSession } from "@/lib/auth/guards";
import { toJobListItem } from "@/lib/jobs/serialize";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const { slug } = await context.params;
  const [job] = await db.select().from(jobs).where(eq(jobs.slug, slug)).limit(1);
  if (!job) return NextResponse.json({ jobs: [] });

  const rows = await db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.status, "published"),
        eq(jobs.category, job.category),
        ne(jobs.id, job.id),
      ),
    )
    .orderBy(desc(jobs.publishedAt))
    .limit(4);

  return NextResponse.json({ jobs: rows.map((row) => toJobListItem(row)) });
}