import { NextResponse } from "next/server";
import { z } from "zod";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  applicationAnswers,
  applicationStatusEvents,
  applications,
  interviews,
  jobQuestions,
  jobs,
  notifications,
  userProfiles,
  users,
} from "@/lib/db/schema";
import { requireSession, isNextResponse } from "@/lib/auth/guards";
import { invalid, isUniqueViolation, notFound } from "@/lib/api/respond";
import { ANSWER_MAX, APPLICATION_SHIFTS, phone } from "@/lib/forms/rules";
import { toInterview } from "@/lib/jobs/serialize";
import type { ApplicationSummary } from "@/lib/types/api";

const createSchema = z.object({
  jobId: z.string().uuid(),
  coverNote: z.string().trim().max(4000, "Keep the note under 4,000 characters").optional(),
  phone,
  neighborhood: z.string().trim().min(2, "Add the town or area you live in").max(120, "Keep the area under 120 characters"),
  shifts: z.array(z.enum(APPLICATION_SHIFTS)).min(1, "Choose at least one shift you can work").max(APPLICATION_SHIFTS.length),
  answers: z
    .array(z.object({ questionId: z.string().uuid(), answer: z.string().max(ANSWER_MAX, `Keep each answer under ${ANSWER_MAX.toLocaleString("en")} characters`) }))
    .max(40)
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
      interview: interviews,
    })
    .from(applications)
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .leftJoin(interviews, eq(interviews.applicationId, applications.id))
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
    interview: toInterview(r.interview),
  }));

  return NextResponse.json({ applications: payload });
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  const [job] = await db.select().from(jobs).where(eq(jobs.id, data.jobId)).limit(1);
  if (!job) return notFound("This role does not exist.");
  if (job.status !== "published") {
    return NextResponse.json({ error: "This role is no longer open to applications." }, { status: 409 });
  }
  if (job.applicationDeadline && job.applicationDeadline.getTime() < Date.now()) {
    return NextResponse.json({ error: "The closing date for this role has passed." }, { status: 409 });
  }

  // Keep only answers to this job's own questions; one answer per question.
  const questions = await db.select().from(jobQuestions).where(eq(jobQuestions.jobId, job.id));
  const given = new Map<string, string>();
  for (const item of data.answers ?? []) {
    const answer = item.answer.trim();
    if (answer) given.set(item.questionId, answer);
  }
  for (const question of questions) {
    if (question.required && !given.get(question.id)) {
      return NextResponse.json({ error: `Answer required: ${question.prompt}`, field: `answers.${question.id}` }, { status: 400 });
    }
  }
  const answers = questions.filter((question) => given.has(question.id)).map((question) => ({ questionId: question.id, answer: given.get(question.id)! }));

  const [profile] = await db
    .select({ displayName: userProfiles.displayName })
    .from(userProfiles)
    .where(eq(userProfiles.userId, session.sub))
    .limit(1);
  const applicant = profile?.displayName?.trim() || session.email;

  try {
    const result = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: applications.id, status: applications.status })
        .from(applications)
        .where(and(eq(applications.userId, session.sub), eq(applications.jobId, job.id)))
        .for("update")
        .limit(1);

      if (existing && existing.status !== "withdrawn") {
        return { conflict: existing.id };
      }

      const values = {
        status: "submitted" as const,
        coverNote: data.coverNote || null,
        phone: data.phone,
        neighborhood: data.neighborhood,
        shifts: [...data.shifts],
      };

      let applicationId: string;
      if (existing) {
        // Applying again after withdrawing starts the same application afresh, with new answers.
        await tx.update(applications).set({ ...values, updatedAt: new Date() }).where(eq(applications.id, existing.id));
        await tx.delete(applicationAnswers).where(eq(applicationAnswers.applicationId, existing.id));
        applicationId = existing.id;
      } else {
        const [row] = await tx.insert(applications).values({ jobId: job.id, userId: session.sub, ...values }).returning({ id: applications.id });
        applicationId = row.id;
      }

      if (answers.length > 0) {
        await tx.insert(applicationAnswers).values(answers.map((item) => ({ applicationId, ...item })));
      }
      await tx.insert(applicationStatusEvents).values({
        applicationId,
        status: "submitted",
        note: existing ? "Application sent again" : "Application received",
        actorId: session.sub,
      });

      const admins = await tx.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
      if (admins.length > 0) {
        await tx.insert(notifications).values(
          admins.map((admin) => ({
            userId: admin.id,
            title: "New application",
            body: `${applicant} applied to ${job.title}.`,
            href: `/dashboard/admin/jobs/${job.slug}/board`,
          })),
        );
      }
      return { applicationId };
    });

    if ("conflict" in result) {
      return NextResponse.json({ error: "You have already applied for this role.", applicationId: result.conflict }, { status: 409 });
    }
    return NextResponse.json({ applicationId: result.applicationId }, { status: 201 });
  } catch (error) {
    // Two submissions at once: the second meets the unique (job, user) index.
    if (isUniqueViolation(error)) {
      return NextResponse.json({ error: "You have already applied for this role." }, { status: 409 });
    }
    throw error;
  }
}
