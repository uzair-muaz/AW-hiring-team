import { NextResponse } from "next/server";
import { asc, count, desc, eq, gte, sum } from "drizzle-orm";
import { db } from "@/lib/db";
import { applications, interviews, jobs, userProfiles, users } from "@/lib/db/schema";
import { requireAdmin, isNextResponse } from "@/lib/auth/guards";
import { toInterview } from "@/lib/jobs/serialize";
import type { AdminStats } from "@/lib/types/api";
import { photoUrl } from "@/lib/storage";

export async function GET() {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [[published], [draft], [today], [week], [positions], byStatus, recent, upcoming] = await Promise.all([
    db
      .select({ value: count() })
      .from(jobs)
      .where(eq(jobs.status, "published")),
    db.select({ value: count() }).from(jobs).where(eq(jobs.status, "draft")),
    db
      .select({ value: count() })
      .from(applications)
      .where(gte(applications.createdAt, startOfDay)),
    db
      .select({ value: count() })
      .from(applications)
      .where(gte(applications.createdAt, weekAgo)),
    db
      .select({ value: sum(jobs.headcount) })
      .from(jobs)
      .where(eq(jobs.status, "published")),
    db
      .select({ status: applications.status, value: count() })
      .from(applications)
      .groupBy(applications.status),
    db
      .select({
        id: applications.id,
        status: applications.status,
        createdAt: applications.createdAt,
        applicantId: users.id,
        applicantName: userProfiles.displayName,
        applicantEmail: users.email,
        photoKey: userProfiles.photoKey,
        jobTitle: jobs.title,
        jobSlug: jobs.slug,
        companyName: jobs.companyName,
      })
      .from(applications)
      .innerJoin(users, eq(applications.userId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .innerJoin(jobs, eq(applications.jobId, jobs.id))
      .orderBy(desc(applications.createdAt))
      .limit(6),
    db
      .select({
        id: applications.id,
        applicantName: userProfiles.displayName,
        applicantEmail: users.email,
        jobTitle: jobs.title,
        jobSlug: jobs.slug,
        interview: interviews,
      })
      .from(interviews)
      .innerJoin(applications, eq(interviews.applicationId, applications.id))
      .innerJoin(users, eq(applications.userId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .innerJoin(jobs, eq(applications.jobId, jobs.id))
      .where(gte(interviews.startsAt, new Date()))
      .orderBy(asc(interviews.startsAt))
      .limit(6),
  ]);

  const pipeline: AdminStats["pipeline"] = {
    submitted: 0,
    under_review: 0,
    interview: 0,
    offered: 0,
    rejected: 0,
    withdrawn: 0,
  };
  for (const row of byStatus) pipeline[row.status] = row.value;

  const payload: AdminStats = {
    publishedJobs: published?.value ?? 0,
    draftJobs: draft?.value ?? 0,
    applicationsToday: today?.value ?? 0,
    applicationsWeek: week?.value ?? 0,
    openPositions: Number(positions?.value ?? 0),
    pipeline,
    recentApplications: recent.map(({ photoKey, applicantId, ...row }) => ({
      ...row,
      photoUrl: photoUrl(applicantId, photoKey),
      createdAt: row.createdAt.toISOString(),
    })),
    nextInterviews: upcoming.map((row) => ({ ...row, interview: toInterview(row.interview)! })),
  };

  return NextResponse.json(payload);
}
