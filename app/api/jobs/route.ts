import { NextResponse } from "next/server";
import { z } from "zod";
import { count, desc, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { applications, jobQuestions, jobs } from "@/lib/db/schema";
import { requireAdmin, requireSession, isNextResponse } from "@/lib/auth/guards";
import { notifySavedSearches } from "@/lib/jobs/alerts";
import { slugifyTitle } from "@/lib/jobs/slug";
import { toJobDetail } from "@/lib/jobs/serialize";
import { jobShapeSchema } from "@/lib/jobs/write-schema";

const createSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  requirements: z.string().optional(),
  companyName: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  city: z.string().nullable().optional(),
  region: z.string().nullable().optional(),
  ...jobShapeSchema,
  country: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  workMode: z.enum(["remote", "hybrid", "onsite"]).optional(),
  employmentType: z
    .enum(["full_time", "part_time", "contract", "internship"])
    .optional(),
  salaryMin: z.number().int().nullable().optional(),
  salaryMax: z.number().int().nullable().optional(),
  status: z.enum(["draft", "published", "closed", "archived"]).optional(),
  applicationDeadline: z.string().datetime().optional(),
  questions: z
    .array(z.object({ prompt: z.string().min(3), required: z.boolean().optional() }))
    .max(8)
    .optional(),
});

export async function GET(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const { searchParams } = new URL(request.url);
  const adminView = searchParams.get("admin") === "true";

  if (adminView) {
    const admin = await requireAdmin();
    if (isNextResponse(admin)) return admin;

    const status = searchParams.get("status");
    const rows =
      status && status !== "all"
        ? await db
            .select()
            .from(jobs)
            .where(eq(jobs.status, status as typeof jobs.status.enumValues[number]))
            .orderBy(desc(jobs.updatedAt))
        : await db.select().from(jobs).orderBy(desc(jobs.updatedAt));

    // Live applications per job, so the list can show how full each pipeline is.
    const counts = await db
      .select({ jobId: applications.jobId, value: count() })
      .from(applications)
      .where(ne(applications.status, "withdrawn"))
      .groupBy(applications.jobId);
    const byJob = new Map(counts.map((row) => [row.jobId, row.value]));

    return NextResponse.json({
      jobs: rows.map((j) => ({
        ...toJobDetail(j),
        updatedAt: j.updatedAt.toISOString(),
        applicationCount: byJob.get(j.id) ?? 0,
      })),
    });
  }

  return NextResponse.json(
    { error: "Use /api/search/jobs for ranked search" },
    { status: 400 },
  );
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const data = parsed.data;
  const status = data.status ?? "draft";
  const slug = slugifyTitle(data.title);

  const [job] = await db
    .insert(jobs)
    .values({
      slug,
      title: data.title,
      description: data.description,
      requirements: data.requirements ?? "",
      companyName: data.companyName ?? "Hiring Agency",
      category: data.category ?? "General",
      tags: data.tags ?? [],
      city: data.city,
      region: data.region,
      country: data.country,
      lat: data.lat,
      lng: data.lng,
      workMode: data.workMode ?? "onsite",
      employmentType: data.employmentType ?? "full_time",
      salaryMin: data.salaryMin,
      salaryMax: data.salaryMax,
      salaryCurrency: data.salaryCurrency ?? "AED",
      payUnit: data.payUnit ?? "month",
      shift: data.shift,
      hoursPerWeek: data.hoursPerWeek,
      headcount: data.headcount ?? 1,
      neighborhood: data.neighborhood,
      siteName: data.siteName,
      licenseNote: data.licenseNote,
      hiringThisWeek: data.hiringThisWeek ?? false,
      experienceNone: data.experienceNone ?? false,
      status,
      publishedAt: status === "published" ? new Date() : null,
      applicationDeadline: data.applicationDeadline
        ? new Date(data.applicationDeadline)
        : null,
      createdById: admin.sub,
    })
    .returning();

  if (data.questions?.length) {
    await db.insert(jobQuestions).values(
      data.questions.map((question, index) => ({
        jobId: job.id,
        prompt: question.prompt,
        required: question.required ?? true,
        position: index,
      })),
    );
  }

  await notifySavedSearches(job);
  return NextResponse.json({ job: toJobDetail(job) }, { status: 201 });
}