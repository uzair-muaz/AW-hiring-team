import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  applications,
  jobViews,
  jobs,
  savedJobs,
} from "@/lib/db/schema";
import { requireAdmin, requireSession, isNextResponse } from "@/lib/auth/guards";
import { notifySavedSearches } from "@/lib/jobs/alerts";
import { toJobDetail } from "@/lib/jobs/serialize";
import { jobShapeSchema } from "@/lib/jobs/write-schema";

const patchSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().min(10).optional(),
  requirements: z.string().optional(),
  companyName: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  city: z.string().nullable().optional(),
  region: z.string().nullable().optional(),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  workMode: z.enum(["remote", "hybrid", "onsite"]).optional(),
  employmentType: z
    .enum(["full_time", "part_time", "contract", "internship"])
    .optional(),
  salaryMin: z.number().int().nullable().optional(),
  salaryMax: z.number().int().nullable().optional(),
  ...jobShapeSchema,
  status: z.enum(["draft", "published", "closed", "archived"]).optional(),
});

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const { slug } = await context.params;
  const [job] = await db
    .select()
    .from(jobs)
    .where(eq(jobs.slug, slug))
    .limit(1);

  if (!job) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (session.role !== "admin" && job.status !== "published") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.insert(jobViews).values({ userId: session.sub, jobId: job.id });

  const [saved] = await db
    .select({ id: savedJobs.jobId })
    .from(savedJobs)
    .where(and(eq(savedJobs.userId, session.sub), eq(savedJobs.jobId, job.id)))
    .limit(1);

  const [applied] = await db
    .select({ id: applications.id })
    .from(applications)
    .where(
      and(
        eq(applications.userId, session.sub),
        eq(applications.jobId, job.id),
        or(eq(applications.status, "submitted"), eq(applications.status, "under_review"), eq(applications.status, "interview"), eq(applications.status, "offered"), eq(applications.status, "rejected")),
      ),
    )
    .limit(1);

  return NextResponse.json({
    job: {
      ...toJobDetail(job, { saved: !!saved, applied: !!applied }),
      applicationId: applied?.id ?? null,
    },
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const { slug } = await context.params;
  const [job] = await db.delete(jobs).where(eq(jobs.slug, slug)).returning({ id: jobs.id });
  if (!job) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const { slug } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(jobs)
    .where(eq(jobs.slug, slug))
    .limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = parsed.data;
  const updates: Partial<typeof jobs.$inferInsert> = {
    ...data,
    updatedAt: new Date(),
  };

  if (data.status === "published" && !existing.publishedAt) {
    updates.publishedAt = new Date();
  }

  const [job] = await db
    .update(jobs)
    .set(updates)
    .where(eq(jobs.id, existing.id))
    .returning();

  if (existing.status !== "published" && job.status === "published") {
    await notifySavedSearches(job);
  }

  return NextResponse.json({ job: toJobDetail(job) });
}