import { NextResponse } from "next/server";
import { z } from "zod";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  applicationAnswers,
  applicationStatusEvents,
  applications,
  jobQuestions,
  jobs,
  notifications,
  users,
} from "@/lib/db/schema";
import { requireSession, isNextResponse } from "@/lib/auth/guards";
import type { ApplicationSummary } from "@/lib/types/api";

const createSchema = z.object({
  jobId: z.string().uuid(),
  coverNote: z.string().max(4000).optional(),
  phone: z.string().min(6).max(40),
  neighborhood: z.string().min(2).max(120),
  shifts: z.array(z.enum(["morning", "afternoon", "night", "weekend"])).min(1),
  answers: z
    .array(z.object({ questionId: z.string().uuid(), answer: z.string().max(4000) }))
    .optional(),
});

export async function GET() {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const rows = await db
    .select({
      application: applications,
      job: {
        id: jobs.id,
        slug: jobs.slug,
        title: jobs.title,
        companyName: jobs.companyName,
        city: jobs.city,
      },
    })
    .from(applications)
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .where(
      and(
        eq(applications.userId, session.sub),
        ne(applications.status, "withdrawn"),
      ),
    )
    .orderBy(desc(applications.updatedAt));

  const payload: ApplicationSummary[] = rows.map((r) => ({
    id: r.application.id,
    status: r.application.status,
    createdAt: r.application.createdAt.toISOString(),
    updatedAt: r.application.updatedAt.toISOString(),
    job: r.job,
  }));

  return NextResponse.json({ applications: payload });
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const [job] = await db
    .select()
    .from(jobs)
    .where(eq(jobs.id, parsed.data.jobId))
    .limit(1);

  if (!job || job.status !== "published") {
    return NextResponse.json({ error: "Job not available" }, { status: 400 });
  }

  const questions = await db
    .select()
    .from(jobQuestions)
    .where(eq(jobQuestions.jobId, job.id));
  const answers = parsed.data.answers ?? [];
  for (const question of questions) {
    if (!question.required) continue;
    const answer = answers.find((item) => item.questionId === question.id)?.answer.trim();
    if (!answer) {
      return NextResponse.json(
        { error: `Answer required: ${question.prompt}` },
        { status: 400 },
      );
    }
  }

  const existing = await db
    .select({ id: applications.id, status: applications.status })
    .from(applications)
    .where(
      and(
        eq(applications.userId, session.sub),
        eq(applications.jobId, job.id),
      ),
    )
    .limit(1);

  if (existing[0] && existing[0].status !== "withdrawn") {
    return NextResponse.json(
      { error: "Already applied", applicationId: existing[0].id },
      { status: 409 },
    );
  }

  let applicationId: string;

  if (existing[0]?.status === "withdrawn") {
    const [row] = await db
      .update(applications)
      .set({
        status: "submitted",
        coverNote: parsed.data.coverNote ?? null,
        phone: parsed.data.phone,
        neighborhood: parsed.data.neighborhood,
        shifts: parsed.data.shifts,
        updatedAt: new Date(),
      })
      .where(eq(applications.id, existing[0].id))
      .returning();
    applicationId = row.id;
  } else {
    const [row] = await db
      .insert(applications)
      .values({
        jobId: job.id,
        userId: session.sub,
        coverNote: parsed.data.coverNote ?? null,
        phone: parsed.data.phone,
        neighborhood: parsed.data.neighborhood,
        shifts: parsed.data.shifts,
        status: "submitted",
      })
      .returning();
    applicationId = row.id;
  }

  const answered = answers.filter((item) => item.answer.trim());
  if (answered.length > 0) {
    await db.insert(applicationAnswers).values(
      answered.map((item) => ({
        applicationId,
        questionId: item.questionId,
        answer: item.answer.trim(),
      })),
    );
  }

  await db.insert(applicationStatusEvents).values({
    applicationId,
    status: "submitted",
    note: "Application received",
    actorId: session.sub,
  });

  const admins = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "admin"));
  if (admins.length > 0) {
    await db.insert(notifications).values(
      admins.map((admin) => ({
        userId: admin.id,
        title: "New application",
        body: `${session.email} applied to ${job.title}.`,
        href: `/dashboard/admin/jobs/${job.slug}/applications`,
      })),
    );
  }

  return NextResponse.json({ applicationId }, { status: 201 });
}