import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { jobQuestions, jobs } from "@/lib/db/schema";
import { isNextResponse, requireSession } from "@/lib/auth/guards";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const { slug } = await context.params;
  const [job] = await db.select({ id: jobs.id, status: jobs.status }).from(jobs).where(eq(jobs.slug, slug)).limit(1);
  // Candidates only ever see published roles, questions included.
  if (!job || (session.role !== "admin" && job.status !== "published")) return NextResponse.json({ questions: [] });

  const questions = await db
    .select({
      id: jobQuestions.id,
      prompt: jobQuestions.prompt,
      required: jobQuestions.required,
    })
    .from(jobQuestions)
    .where(eq(jobQuestions.jobId, job.id))
    .orderBy(asc(jobQuestions.position));

  return NextResponse.json({ questions });
}