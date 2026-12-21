import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userPreferences, userProfiles } from "@/lib/db/schema";
import { requireSession, isNextResponse } from "@/lib/auth/guards";

const patchSchema = z.object({
  displayName: z.string().max(120).nullable().optional(),
  headline: z.string().max(200).nullable().optional(),
  city: z.string().max(120).nullable().optional(),
  region: z.string().max(120).nullable().optional(),
  country: z.string().max(120).nullable().optional(),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  skills: z.array(z.string()).optional(),
  phone: z.string().max(40).nullable().optional(),
  neighborhood: z.string().max(120).nullable().optional(),
  languages: z.array(z.string().max(40)).max(12).optional(),
  yearsExperience: z.number().int().min(0).max(60).nullable().optional(),
  workModes: z.array(z.enum(["remote", "hybrid", "onsite"])).optional(),
  employmentTypes: z
    .array(z.enum(["full_time", "part_time", "contract", "internship"]))
    .optional(),
  categories: z.array(z.string()).optional(),
  salaryMin: z.number().int().nullable().optional(),
  salaryMax: z.number().int().nullable().optional(),
  openToRelocate: z.boolean().optional(),
  shifts: z.array(z.enum(["morning", "afternoon", "night", "weekend"])).optional(),
});

export async function PATCH(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const data = parsed.data;
  const profileFields = {
    displayName: data.displayName,
    headline: data.headline,
    city: data.city,
    region: data.region,
    country: data.country,
    lat: data.lat,
    lng: data.lng,
    skills: data.skills,
    phone: data.phone,
    neighborhood: data.neighborhood,
    languages: data.languages,
    yearsExperience: data.yearsExperience,
    updatedAt: new Date(),
  };

  const cleanProfile = Object.fromEntries(
    Object.entries(profileFields).filter(([, v]) => v !== undefined),
  );

  if (Object.keys(cleanProfile).length > 0) {
    await db
      .update(userProfiles)
      .set(cleanProfile)
      .where(eq(userProfiles.userId, session.sub));
  }

  const prefFields = {
    workModes: data.workModes,
    employmentTypes: data.employmentTypes,
    categories: data.categories,
    salaryMin: data.salaryMin,
    salaryMax: data.salaryMax,
    openToRelocate: data.openToRelocate,
    shifts: data.shifts,
  };
  const cleanPrefs = Object.fromEntries(
    Object.entries(prefFields).filter(([, v]) => v !== undefined),
  );

  if (Object.keys(cleanPrefs).length > 0) {
    await db
      .update(userPreferences)
      .set(cleanPrefs)
      .where(eq(userPreferences.userId, session.sub));
  }

  return NextResponse.json({ ok: true });
}