import { NextResponse } from "next/server";
import { z } from "zod";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  applicationStatusEvents,
  applications,
  interviews,
  jobs,
  notifications,
} from "@/lib/db/schema";
import { requireSession, isNextResponse } from "@/lib/auth/guards";
import { invalid, isUuid, notFound } from "@/lib/api/respond";
import { NOTE_MAX } from "@/lib/forms/rules";
import { toInterview } from "@/lib/jobs/serialize";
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
  note: z.string().trim().max(NOTE_MAX).optional(),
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
  if (!isUuid(id)) return notFound();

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

  const [interview] = await db.select().from(interviews).where(eq(interviews.applicationId, id)).limit(1);

  const payload: ApplicationDetail = {
    id: row.application.id,
    status: row.application.status,
    coverNote: row.application.coverNote,
    createdAt: row.application.createdAt.toISOString(),
    updatedAt: row.application.updatedAt.toISOString(),
    job: row.job,
    interview: toInterview(interview),
    timeline: timeline.map((t) => ({
      id: t.id,
      status: t.status,
      note: t.note,
      createdAt: t.createdAt.toISOString(),
    })),
  };

  return NextResponse.json(payload);
}

/** A candidate can step back from an application that is still in play. */
const CAN_WITHDRAW = new Set(["submitted", "under_review", "interview", "offered"]);

export async function PATCH(request: Request, context: RouteContext) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const { id } = await context.params;
  if (!isUuid(id)) return notFound();
  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);

  const nextStatus = parsed.data.status;
  if (!nextStatus) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const result = await db.transaction(async (tx) => {
    const [app] = await tx.select().from(applications).where(eq(applications.id, id)).for("update").limit(1);
    if (!app) return { error: "Not found", status: 404 } as const;

    const isOwner = app.userId === session.sub;
    const isAdmin = session.role === "admin";
    if (!isOwner && !isAdmin) return { error: "Forbidden", status: 403 } as const;

    if (isAdmin && !isOwner) {
      // Withdrawing is the candidate's decision, and a withdrawn application is out of the pipeline.
      if (nextStatus === "withdrawn") {
        return { error: "Only the candidate can withdraw an application.", status: 400 } as const;
      }
      if (app.status === "withdrawn") {
        return { error: "The candidate has withdrawn this application.", status: 409 } as const;
      }
    } else {
      if (nextStatus !== "withdrawn") return { error: "Forbidden", status: 403 } as const;
      if (app.status === "withdrawn") return { app, changed: false } as const;
      if (!CAN_WITHDRAW.has(app.status)) {
        return { error: "This application is closed and can no longer be withdrawn.", status: 409 } as const;
      }
    }

    if (app.status === nextStatus) return { app, changed: false } as const;

    const [updated] = await tx
      .update(applications)
      .set({ status: nextStatus, updatedAt: new Date() })
      .where(eq(applications.id, id))
      .returning();

    // The interview belongs to its stage; its date stays in the history.
    if (nextStatus !== "interview") await tx.delete(interviews).where(eq(interviews.applicationId, id));

    await tx.insert(applicationStatusEvents).values({
      applicationId: id,
      status: nextStatus,
      note: parsed.data.note || (isOwner ? "Withdrawn by applicant" : "Status updated"),
      actorId: session.sub,
    });

    if (!isOwner) {
      const [job] = await tx.select({ title: jobs.title }).from(jobs).where(eq(jobs.id, app.jobId)).limit(1);
      await tx.insert(notifications).values({
        userId: app.userId,
        title: "Application update",
        body: statusMessage(job?.title ?? "Your application", nextStatus),
        href: `/dashboard/applications/${id}`,
      });
    }
    return { app: updated, changed: true } as const;
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({
    id: result.app.id,
    status: result.app.status,
    updatedAt: result.app.updatedAt.toISOString(),
  });
}
