import { NextResponse } from "next/server";
import { z } from "zod";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  applicationStatusEvents,
  applications,
  jobs,
  notifications,
} from "@/lib/db/schema";
import { requireAdmin, requireSession, isNextResponse } from "@/lib/auth/guards";
import type { ApplicationDetail } from "@/lib/types/api";

const patchSchema = z.object({
  status: z
    .enum([
      "submitted",
      "under_review",
      "interview",
      "offered",
      "rejected",
      "withdrawn",
    ])
    .optional(),
  note: z.string().max(2000).optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

/** One plain sentence for the candidate's inbox when a recruiter moves them. */
function statusMessage(title: string, status: string): string {
  switch (status) {
    case "under_review":
      return `${title} is now under review.`;
    case "interview":
      return `${title} is now at interview.`;
    case "offered":
      return `${title}: the employer has made an offer.`;
    case "rejected":
      return `${title}: not selected this time.`;
    case "submitted":
      return `${title} is back at submitted.`;
    default:
      return `${title}: status changed to ${status.replaceAll("_", " ")}.`;
  }
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const { id } = await context.params;

  const [row] = await db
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
    .where(eq(applications.id, id))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (session.role !== "admin" && row.application.userId !== session.sub) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const timeline = await db
    .select()
    .from(applicationStatusEvents)
    .where(eq(applicationStatusEvents.applicationId, id))
    .orderBy(asc(applicationStatusEvents.createdAt));

  const payload: ApplicationDetail = {
    id: row.application.id,
    status: row.application.status,
    coverNote: row.application.coverNote,
    createdAt: row.application.createdAt.toISOString(),
    updatedAt: row.application.updatedAt.toISOString(),
    job: row.job,
    timeline: timeline.map((t) => ({
      id: t.id,
      status: t.status,
      note: t.note,
      createdAt: t.createdAt.toISOString(),
    })),
  };

  return NextResponse.json(payload);
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const [app] = await db
    .select()
    .from(applications)
    .where(eq(applications.id, id))
    .limit(1);
  if (!app) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const isOwner = app.userId === session.sub;
  const isAdmin = session.role === "admin";

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const nextStatus = parsed.data.status;
  if (!nextStatus) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  if (isOwner && !isAdmin && nextStatus !== "withdrawn") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (isAdmin) {
    const admin = await requireAdmin();
    if (isNextResponse(admin)) return admin;
  }

  const [updated] = await db
    .update(applications)
    .set({ status: nextStatus, updatedAt: new Date() })
    .where(eq(applications.id, id))
    .returning();

  await db.insert(applicationStatusEvents).values({
    applicationId: id,
    status: nextStatus,
    note: parsed.data.note ?? (isOwner ? "Withdrawn by applicant" : "Status updated"),
    actorId: session.sub,
  });

  if (isAdmin && app.userId !== session.sub && nextStatus !== app.status) {
    const [job] = await db
      .select({ title: jobs.title })
      .from(jobs)
      .where(eq(jobs.id, app.jobId))
      .limit(1);
    await db.insert(notifications).values({
      userId: app.userId,
      title: "Application update",
      body: statusMessage(job?.title ?? "Your application", nextStatus),
      href: `/dashboard/applications/${id}`,
    });
  }

  return NextResponse.json({
    id: updated.id,
    status: updated.status,
    updatedAt: updated.updatedAt.toISOString(),
  });
}