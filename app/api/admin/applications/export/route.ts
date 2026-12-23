import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { applicationAnswers, applications, jobQuestions, jobs, userProfiles, users } from "@/lib/db/schema";
import { isNextResponse, requireAdmin } from "@/lib/auth/guards";
import { isUuid, notFound } from "@/lib/api/respond";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;
  const jobId = new URL(request.url).searchParams.get("jobId");
  if (!isUuid(jobId)) return NextResponse.json({ error: "jobId required" }, { status: 400 });

  const [job] = await db.select({ title: jobs.title, slug: jobs.slug }).from(jobs).where(eq(jobs.id, jobId)).limit(1);
  if (!job) return notFound();
  const rows = await db
    .select({
      email: users.email,
      name: userProfiles.displayName,
      status: applications.status,
      coverNote: applications.coverNote,
      phone: applications.phone,
      neighborhood: applications.neighborhood,
      createdAt: applications.createdAt,
      applicationId: applications.id,
    })
    .from(applications)
    .innerJoin(users, eq(applications.userId, users.id))
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .where(eq(applications.jobId, jobId));

  const answers = await db
    .select({
      applicationId: applicationAnswers.applicationId,
      prompt: jobQuestions.prompt,
      answer: applicationAnswers.answer,
    })
    .from(applicationAnswers)
    .innerJoin(jobQuestions, eq(applicationAnswers.questionId, jobQuestions.id))
    .where(eq(jobQuestions.jobId, jobId));

  const header = ["name", "email", "phone", "lives_in", "status", "applied_at", "note_from_candidate", "answers"];
  const lines = rows.map((row) => {
    const extra = answers
      .filter((item) => item.applicationId === row.applicationId)
      .map((item) => `${item.prompt}: ${item.answer}`)
      .join(" | ");
    return [row.name ?? "", row.email, row.phone ?? "", row.neighborhood ?? "", row.status, row.createdAt.toISOString(), row.coverNote ?? "", extra]
      .map(csv)
      .join(",");
  });

  // The slug is already plain ASCII, which is all a response header may carry.
  const filename = `${job.slug.replace(/[^a-z0-9-]/gi, "") || "applications"}-applicants.csv`;
  // The byte-order mark makes Excel read the file as UTF-8, so names with accents survive.
  return new NextResponse("\uFEFF" + [header.join(","), ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

/**
 * One CSV cell. A value that starts with = + - or @ would run as a formula when a recruiter opens the
 * file in a spreadsheet, so it is prefixed with an apostrophe, which spreadsheets show as plain text.
 */
function csv(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}
