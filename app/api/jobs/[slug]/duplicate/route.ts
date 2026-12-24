import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { jobQuestions, jobs } from "@/lib/db/schema";
import { isNextResponse, requireAdmin } from "@/lib/auth/guards";
import { slugifyTitle } from "@/lib/jobs/slug";
import { toJobDetail } from "@/lib/jobs/serialize";

type RouteContext = { params: Promise<{ slug: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;
  const { slug } = await context.params;
  const [source] = await db.select().from(jobs).where(eq(jobs.slug, slug)).limit(1);
  if (!source) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [copy] = await db
    .insert(jobs)
    .values({
      slug: slugifyTitle(`${source.title} copy`),
      title: `${source.title} (copy)`,
      description: source.description,
      requirements: source.requirements,
      companyName: source.companyName,
      category: source.category,
      tags: source.tags,
      city: source.city,
      region: source.region,
      country: source.country,
      lat: source.lat,
      lng: source.lng,
      workMode: source.workMode,
      employmentType: source.employmentType,
      salaryMin: source.salaryMin,
      salaryMax: source.salaryMax,
      salaryCurrency: source.salaryCurrency,
      payUnit: source.payUnit,
      shift: source.shift,
      hoursPerWeek: source.hoursPerWeek,
      headcount: source.headcount,
      neighborhood: source.neighborhood,
      siteName: source.siteName,
      licenseNote: source.licenseNote,
      provisions: source.provisions,
      benefits: source.benefits,
      contractLength: source.contractLength,
      hiringThisWeek: source.hiringThisWeek,
      experienceNone: source.experienceNone,
      status: "draft",
      createdById: admin.sub,
    })
    .returning();

  const questions = await db
    .select()
    .from(jobQuestions)
    .where(eq(jobQuestions.jobId, source.id))
    .orderBy(asc(jobQuestions.position));
  if (questions.length > 0) {
    await db.insert(jobQuestions).values(
      questions.map((question) => ({
        jobId: copy.id,
        prompt: question.prompt,
        required: question.required,
        position: question.position,
      })),
    );
  }

  return NextResponse.json({ job: toJobDetail(copy) }, { status: 201 });
}