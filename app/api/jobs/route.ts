import { NextResponse } from "next/server";
import { count, desc, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { applications, jobQuestions, jobs } from "@/lib/db/schema";
import { requireAdmin, requireSession, isNextResponse } from "@/lib/auth/guards";
import { notifySavedSearches } from "@/lib/jobs/alerts";
import { slugifyTitle } from "@/lib/jobs/slug";
import { toJobDetail } from "@/lib/jobs/serialize";
import { createJobSchema, jobProblem } from "@/lib/jobs/write-schema";
import { invalid } from "@/lib/api/respond";

export async function GET(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const { searchParams } = new URL(request.url);
  const adminView = searchParams.get("admin") === "true";

  if (adminView) {
    const admin = await requireAdmin();
    if (isNextResponse(admin)) return admin;

    const requested = searchParams.get("status");
    const status = (jobs.status.enumValues as readonly string[]).includes(requested ?? "") ? requested : null;
    const rows =
      status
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
  const parsed = createJobSchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);

  const data = parsed.data;
  const status = data.status ?? "draft";
  const slug = slugifyTitle(data.title);
  const applicationDeadline = data.applicationDeadline ? new Date(data.applicationDeadline) : null;
  const problem = jobProblem({ salaryMin: data.salaryMin, salaryMax: data.salaryMax, status, applicationDeadline });
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const job = await db.transaction(async (tx) => {
  const [job] = await tx
    .insert(jobs)
    .values({
      slug,
      title: data.title,
      description: data.description,
      requirements: data.requirements ?? "",
      companyName: data.companyName ?? "Employer to be confirmed",
      category: data.category ?? "General",
      tags: data.tags ?? [],
      city: data.city,
      region: data.region,
      // Every role today is in the United Arab Emirates.
      country: data.country ?? "AE",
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
      provisions: data.provisions ?? {},
      benefits: data.benefits ?? "",
      contractLength: data.contractLength,
      hiringThisWeek: data.hiringThisWeek ?? false,
      experienceNone: data.experienceNone ?? false,
      status,
      publishedAt: status === "published" ? new Date() : null,
      applicationDeadline,
      createdById: admin.sub,
    })
    .returning();

  if (data.questions?.length) {
    await tx.insert(jobQuestions).values(
      data.questions.map((question, index) => ({
        jobId: job.id,
        prompt: question.prompt,
        required: question.required ?? true,
        position: index,
      })),
    );
  }
  return job;
  });

  await notifySavedSearches(job);
  return NextResponse.json({ job: toJobDetail(job) }, { status: 201 });
}
