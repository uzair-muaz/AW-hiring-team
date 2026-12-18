import { NextResponse } from "next/server";
import { count, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { applications, jobs } from "@/lib/db/schema";
import { requireAdmin, isNextResponse } from "@/lib/auth/guards";
import type { AdminStats } from "@/lib/types/api";

export async function GET() {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [[published], [draft], [today], [week]] = await Promise.all([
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
  ]);

  const payload: AdminStats = {
    publishedJobs: published?.value ?? 0,
    draftJobs: draft?.value ?? 0,
    applicationsToday: today?.value ?? 0,
    applicationsWeek: week?.value ?? 0,
  };

  return NextResponse.json(payload);
}