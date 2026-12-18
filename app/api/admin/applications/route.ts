import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { applications, jobs, userProfiles, users } from "@/lib/db/schema";
import { requireAdmin, isNextResponse } from "@/lib/auth/guards";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const jobId = new URL(request.url).searchParams.get("jobId");
  if (!jobId) {
    return NextResponse.json({ error: "jobId required" }, { status: 400 });
  }

  const rows = await db
    .select({
      id: applications.id,
      status: applications.status,
      createdAt: applications.createdAt,
      updatedAt: applications.updatedAt,
      coverNote: applications.coverNote,
      applicantEmail: users.email,
      applicantName: userProfiles.displayName,
      jobTitle: jobs.title,
    })
    .from(applications)
    .innerJoin(users, eq(applications.userId, users.id))
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .innerJoin(jobs, eq(applications.jobId, jobs.id))
    .where(eq(applications.jobId, jobId))
    .orderBy(desc(applications.updatedAt));

  return NextResponse.json({
    applications: rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
  });
}