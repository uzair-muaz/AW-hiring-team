import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { applicationAnswers, applications, interviews, jobQuestions, jobs, userProfiles, users } from "@/lib/db/schema";
import { requireAdmin, isNextResponse } from "@/lib/auth/guards";
import { isUuid } from "@/lib/api/respond";
import { toInterview } from "@/lib/jobs/serialize";
import { photoUrl } from "@/lib/storage";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const jobId = new URL(request.url).searchParams.get("jobId");
  if (!isUuid(jobId)) {
    return NextResponse.json({ error: "jobId required" }, { status: 400 });
  }

  const rows = await db
    .select({
      id: applications.id,
      status: applications.status,
      createdAt: applications.createdAt,
      updatedAt: applications.updatedAt,
      coverNote: applications.coverNote,
      phone: applications.phone,
      neighborhood: applications.neighborhood,
      shifts: applications.shifts,
      applicantId: users.id,
      applicantEmail: users.email,
      applicantName: userProfiles.displayName,
      photoKey: userProfiles.photoKey,
      headline: userProfiles.headline,
      about: userProfiles.about,
      city: userProfiles.city,
      country: userProfiles.country,
      languages: userProfiles.languages,
      skills: userProfiles.skills,
      yearsExperience: userProfiles.yearsExperience,
      jobTitle: jobs.title,
      interview: interviews,
    })
    .from(applications)
    .innerJoin(users, eq(applications.userId, users.id))
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .leftJoin(interviews, eq(interviews.applicationId, applications.id))
    .where(eq(applications.jobId, jobId))
    .orderBy(desc(applications.updatedAt));

  // What each candidate answered to this job's screening questions.
  const answers = await db
    .select({
      applicationId: applicationAnswers.applicationId,
      prompt: jobQuestions.prompt,
      answer: applicationAnswers.answer,
    })
    .from(applicationAnswers)
    .innerJoin(jobQuestions, eq(applicationAnswers.questionId, jobQuestions.id))
    .where(eq(jobQuestions.jobId, jobId))
    .orderBy(asc(jobQuestions.position));

  return NextResponse.json({
    applications: rows.map(({ photoKey, interview, ...r }) => ({
      ...r,
      interview: toInterview(interview),
      photoUrl: photoUrl(r.applicantId, photoKey),
      languages: r.languages ?? [],
      skills: r.skills ?? [],
      shifts: r.shifts ?? [],
      answers: answers
        .filter((answer) => answer.applicationId === r.id)
        .map(({ prompt, answer }) => ({ prompt, answer })),
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
  });
}
