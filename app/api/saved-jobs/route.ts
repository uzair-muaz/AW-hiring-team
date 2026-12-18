import { NextResponse } from "next/server";
import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { jobs, savedJobs } from "@/lib/db/schema";
import { requireSession, isNextResponse } from "@/lib/auth/guards";
import { toJobListItem } from "@/lib/jobs/serialize";

const schema = z.object({
  jobId: z.string().uuid(),
});

export async function GET() {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const rows = await db
    .select({ job: jobs })
    .from(savedJobs)
    .innerJoin(jobs, eq(savedJobs.jobId, jobs.id))
    .where(eq(savedJobs.userId, session.sub))
    .orderBy(desc(savedJobs.createdAt));

  return NextResponse.json({
    jobs: rows.map((r) => toJobListItem(r.job, { saved: true })),
  });
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  await db
    .insert(savedJobs)
    .values({ userId: session.sub, jobId: parsed.data.jobId })
    .onConflictDoNothing({
      target: [savedJobs.userId, savedJobs.jobId],
    });

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  await db
    .delete(savedJobs)
    .where(
      and(
        eq(savedJobs.userId, session.sub),
        eq(savedJobs.jobId, parsed.data.jobId),
      ),
    );

  return NextResponse.json({ ok: true });
}