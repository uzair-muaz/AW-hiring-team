import { NextResponse } from "next/server";
import { and, count, eq, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { applications, jobQuestions, jobViews, jobs, savedJobs } from "@/lib/db/schema";
import { requireAdmin, requireSession, isNextResponse } from "@/lib/auth/guards";
import { notifySavedSearches } from "@/lib/jobs/alerts";
import { toJobDetail } from "@/lib/jobs/serialize";
import { jobProblem, patchJobSchema } from "@/lib/jobs/write-schema";
import { invalid } from "@/lib/api/respond";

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
      acceptingApplications:
        job.status === "published" && (!job.applicationDeadline || job.applicationDeadline.getTime() >= Date.now()),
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
  const parsed = patchJobSchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);

  const [existing] = await db.select().from(jobs).where(eq(jobs.slug, slug)).limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { questions, applicationDeadline, ...fields } = parsed.data;
  const updates: Partial<typeof jobs.$inferInsert> = { ...fields, updatedAt: new Date() };
  if (applicationDeadline !== undefined) {
    updates.applicationDeadline = applicationDeadline ? new Date(applicationDeadline) : null;
  }

  // Judge the job as it will be once this change is applied, not the change on its own.
  const problem = jobProblem({
    salaryMin: fields.salaryMin !== undefined ? fields.salaryMin : existing.salaryMin,
    salaryMax: fields.salaryMax !== undefined ? fields.salaryMax : existing.salaryMax,
    status: fields.status ?? existing.status,
    applicationDeadline: updates.applicationDeadline !== undefined ? updates.applicationDeadline : existing.applicationDeadline,
  });
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  if (fields.status === "published" && !existing.publishedAt) {
    updates.publishedAt = new Date();
  }

  const result = await db.transaction(async (tx) => {
    if (questions) {
      const current = await tx
        .select({ prompt: jobQuestions.prompt })
        .from(jobQuestions)
        .where(eq(jobQuestions.jobId, existing.id))
        .orderBy(jobQuestions.position);
      const changed =
        current.length !== questions.length || current.some((question, index) => question.prompt !== questions[index].prompt);
      if (changed) {
        // Answers already given point at the questions as they were asked.
        const [{ total }] = await tx
          .select({ total: count() })
          .from(applications)
          .where(and(eq(applications.jobId, existing.id), ne(applications.status, "withdrawn")));
        if (total > 0) {
          return { error: "Screening questions cannot change once candidates have applied. Duplicate the job to ask different ones." } as const;
        }
        await tx.delete(jobQuestions).where(eq(jobQuestions.jobId, existing.id));
        if (questions.length > 0) {
          await tx.insert(jobQuestions).values(
            questions.map((question, index) => ({
              jobId: existing.id,
              prompt: question.prompt,
              required: question.required ?? true,
              position: index,
            })),
          );
        }
      }
    }
    const [job] = await tx.update(jobs).set(updates).where(eq(jobs.id, existing.id)).returning();
    return { job } as const;
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }
  const { job } = result;

  // Job alerts go out the first time a role is published, not each time it is reopened.
  if (!existing.publishedAt && job.status === "published") {
    await notifySavedSearches(job);
  }

  return NextResponse.json({ job: toJobDetail(job) });
}
