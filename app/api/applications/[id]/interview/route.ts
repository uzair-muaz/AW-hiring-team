import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { invalid, isUuid, notFound } from "@/lib/api/respond";
import { isNextResponse, requireAdmin, requireSession } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { applicationStatusEvents, applications, interviews, jobs, notifications, userProfiles, users } from "@/lib/db/schema";
import { interviewReplySchema, interviewSchema, interviewTime } from "@/lib/forms/interview";

type RouteContext = { params: Promise<{ id: string }> };
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const refuse = (error: string, status: number) => ({ error, status }) as const;
const answer = (result: { error: string; status: number } | { ok: true }) =>
  "error" in result ? NextResponse.json({ error: result.error }, { status: result.status }) : NextResponse.json(result);

/** The application, held until the transaction ends so two people cannot change it at once, with its job. */
async function lock(tx: Transaction, id: string) {
  const [application] = await tx.select().from(applications).where(eq(applications.id, id)).for("update").limit(1);
  if (!application) return null;
  const [job] = await tx.select({ title: jobs.title, slug: jobs.slug }).from(jobs).where(eq(jobs.id, application.jobId)).limit(1);
  const [interview] = await tx.select().from(interviews).where(eq(interviews.applicationId, id)).limit(1);
  return { application, job, interview };
}

/** A recruiter arranges the interview or changes it. This also moves the application to the interview stage. */
export async function PUT(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;
  const { id } = await context.params;
  if (!isUuid(id)) return notFound();
  const parsed = interviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalid(parsed.error);
  const startsAt = new Date(parsed.data.startsAt);
  const values = { startsAt, format: parsed.data.format, place: parsed.data.place || null, details: parsed.data.details || null };

  const result = await db.transaction(async (tx) => {
    const found = await lock(tx, id);
    if (!found) return refuse("Not found", 404);
    const { application, job, interview } = found;
    if (application.status === "withdrawn") return refuse("The candidate has withdrawn this application.", 409);
    if (application.status === "offered" || application.status === "rejected") {
      return refuse("This application is past the interview stage. Move it back first.", 409);
    }

    // A new time, format or place needs a new answer from the candidate. New instructions alone do not.
    const moved = !interview || interview.startsAt.getTime() !== startsAt.getTime() || interview.format !== values.format || interview.place !== values.place;
    const next = { ...values, updatedAt: new Date(), ...(moved ? { response: "pending", responseNote: null } : {}) };
    await tx
      .insert(interviews)
      .values({ applicationId: id, ...next })
      .onConflictDoUpdate({ target: interviews.applicationId, set: next });
    await tx.update(applications).set({ status: "interview", updatedAt: new Date() }).where(eq(applications.id, id));

    const when = interviewTime(startsAt.toISOString(), "candidate").full;
    const newTime = interview && interview.startsAt.getTime() !== startsAt.getTime();
    if (moved) {
      await tx.insert(applicationStatusEvents).values({
        applicationId: id,
        status: "interview",
        note: !interview ? `Interview arranged for ${when}` : newTime ? `Interview moved to ${when}` : "Interview details changed",
        actorId: admin.sub,
      });
    }
    await tx.insert(notifications).values({
      userId: application.userId,
      title: interview ? "Interview changed" : "Interview arranged",
      body: moved ? `${job.title}: ${when}. Open it to confirm that you can attend.` : `${job.title}: there are new instructions for your interview.`,
      href: `/dashboard/applications/${id}`,
    });
    return { ok: true } as const;
  });
  return answer(result);
}

/** The candidate confirms the interview or asks for another time. */
export async function PATCH(request: Request, context: RouteContext) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;
  const { id } = await context.params;
  if (!isUuid(id)) return notFound();
  const parsed = interviewReplySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalid(parsed.error);
  const { response } = parsed.data;
  const note = response === "change_requested" ? parsed.data.note || null : null;

  const result = await db.transaction(async (tx) => {
    const found = await lock(tx, id);
    if (!found) return refuse("Not found", 404);
    const { application, job, interview } = found;
    if (application.userId !== session.sub) return refuse("Forbidden", 403);
    if (!interview || application.status !== "interview") return refuse("This interview is no longer planned.", 409);
    if (interview.startsAt.getTime() < Date.now()) return refuse("The time of this interview has passed.", 409);
    if (interview.response === response && interview.responseNote === note) return { ok: true } as const;

    await tx.update(interviews).set({ response, responseNote: note, updatedAt: new Date() }).where(eq(interviews.applicationId, id));
    await tx.insert(applicationStatusEvents).values({
      applicationId: id,
      status: "interview",
      note: response === "confirmed" ? "Interview confirmed by the candidate" : `Another time asked for: ${note}`,
      actorId: session.sub,
    });

    const [profile] = await tx.select({ name: userProfiles.displayName }).from(userProfiles).where(eq(userProfiles.userId, session.sub)).limit(1);
    const name = profile?.name?.trim() || session.email;
    const when = interviewTime(interview.startsAt.toISOString(), "recruiter").short;
    const admins = await tx.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
    if (admins.length > 0) {
      await tx.insert(notifications).values(
        admins.map((admin) => ({
          userId: admin.id,
          title: response === "confirmed" ? "Interview confirmed" : "Another interview time asked for",
          body: response === "confirmed" ? `${name} will attend: ${job.title}, ${when}.` : `${name} cannot make ${when} for ${job.title}. ${note}`,
          href: `/dashboard/admin/jobs/${job.slug}/board`,
        })),
      );
    }
    return { ok: true } as const;
  });
  return answer(result);
}

/** A recruiter cancels the interview. The application stays at the interview stage. */
export async function DELETE(_request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;
  const { id } = await context.params;
  if (!isUuid(id)) return notFound();

  const result = await db.transaction(async (tx) => {
    const found = await lock(tx, id);
    if (!found) return refuse("Not found", 404);
    if (!found.interview) return { ok: true } as const;
    const { application, job } = found;
    await tx.delete(interviews).where(eq(interviews.applicationId, id));
    await tx.insert(applicationStatusEvents).values({ applicationId: id, status: application.status, note: "Interview cancelled", actorId: admin.sub });
    await tx.insert(notifications).values({
      userId: application.userId,
      title: "Interview cancelled",
      body: `${job.title}: the interview is cancelled. We will write to you here about the next step.`,
      href: `/dashboard/applications/${id}`,
    });
    return { ok: true } as const;
  });
  return answer(result);
}
