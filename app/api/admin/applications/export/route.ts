import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { applicationAnswers, applications, jobQuestions, jobs, userProfiles, users } from "@/lib/db/schema";
import { isNextResponse, requireAdmin } from "@/lib/auth/guards";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;
  const jobId = new URL(request.url).searchParams.get("jobId");
  if (!jobId) return NextResponse.json({ error: "jobId required" }, { status: 400 });

  const [job] = await db.select({ title: jobs.title }).from(jobs).where(eq(jobs.id, jobId)).limit(1);
  const rows = await db
    .select({
      email: users.email,
      name: userProfiles.displayName,
      status: applications.status,
      coverNote: applications.coverNote,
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

  const header = ["name", "email", "status", "applied_at", "cover_note", "answers"];
  const lines = rows.map((row) => {
    const extra = answers
      .filter((item) => item.applicationId === row.applicationId)
      .map((item) => `${item.prompt}: ${item.answer}`)
      .join(" | ");
    return [row.name ?? "", row.email, row.status, row.createdAt.toISOString(), row.coverNote ?? "", extra]
      .map(csv)
      .join(",");
  });

  const filename = `${(job?.title ?? "applications").replaceAll(" ", "-").toLowerCase()}.csv`;
  return new NextResponse([header.join(","), ...lines].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

function csv(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}