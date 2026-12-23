import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { userPreferences, userProfiles } from "@/lib/db/schema";
import { requireSession, isNextResponse } from "@/lib/auth/guards";
import { invalid } from "@/lib/api/respond";
import { LANGUAGES_MAX, PAY_MAX, PHONE_MESSAGE, SKILLS_MAX, YEARS_MAX, isPhone } from "@/lib/forms/rules";

const line = (max: number, label: string) =>
  z.string().trim().max(max, `Keep ${label} under ${max} characters`).nullable().optional();

const pay = z.number().int("Pay must be a whole number").min(0, "Pay cannot be negative").max(PAY_MAX, `Pay cannot be more than ${PAY_MAX.toLocaleString("en")}`).nullable().optional();

const patchSchema = z.object({
  displayName: z.string().trim().min(2, "Enter your full name").max(120, "Keep your name under 120 characters").optional(),
  headline: line(200, "the one-line summary"),
  about: z.string().trim().max(1500, "Keep the description of your experience under 1,500 characters").nullable().optional(),
  city: line(120, "the city"),
  region: line(120, "the region"),
  country: line(120, "the country"),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  skills: z.array(z.string().trim().min(1).max(60, "Keep each skill under 60 characters")).max(SKILLS_MAX, `List up to ${SKILLS_MAX} skills`).optional(),
  phone: z
    .string()
    .trim()
    .max(40, PHONE_MESSAGE)
    .refine((value) => value === "" || isPhone(value), PHONE_MESSAGE)
    .nullable()
    .optional(),
  neighborhood: line(120, "the area"),
  languages: z.array(z.string().trim().min(1).max(40, "Keep each language under 40 characters")).max(LANGUAGES_MAX, `List up to ${LANGUAGES_MAX} languages`).optional(),
  yearsExperience: z.number().int("Years of experience must be a whole number").min(0, "Years of experience cannot be negative").max(YEARS_MAX, `Years of experience cannot be more than ${YEARS_MAX}`).nullable().optional(),
  workModes: z.array(z.enum(["remote", "hybrid", "onsite"])).max(3).optional(),
  employmentTypes: z.array(z.enum(["full_time", "part_time", "contract", "internship"])).max(4).optional(),
  categories: z.array(z.string().trim().min(1).max(120)).max(20).optional(),
  salaryMin: pay,
  salaryMax: pay,
  openToRelocate: z.boolean().optional(),
  shifts: z.array(z.enum(["morning", "afternoon", "night", "weekend"])).max(4).optional(),
});

export async function PATCH(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);

  const data = parsed.data;
  if (data.salaryMin != null && data.salaryMax != null && data.salaryMin > data.salaryMax) {
    return NextResponse.json({ error: "The lower pay figure cannot be more than the higher one.", field: "salaryMax" }, { status: 400 });
  }
  // An empty box means "no value", not an empty string.
  const blank = <T,>(value: T) => (value === "" ? null : value);
  const profileFields = {
    displayName: blank(data.displayName),
    headline: blank(data.headline),
    about: blank(data.about),
    city: blank(data.city),
    region: blank(data.region),
    country: blank(data.country),
    lat: data.lat,
    lng: data.lng,
    skills: data.skills,
    phone: blank(data.phone),
    neighborhood: blank(data.neighborhood),
    languages: data.languages,
    yearsExperience: data.yearsExperience,
    updatedAt: new Date(),
  };

  const cleanProfile = Object.fromEntries(
    Object.entries(profileFields).filter(([, v]) => v !== undefined),
  );

  if (Object.keys(cleanProfile).length > 0) {
    await db
      .insert(userProfiles)
      .values({ userId: session.sub, ...cleanProfile })
      .onConflictDoUpdate({ target: userProfiles.userId, set: cleanProfile });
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
      .insert(userPreferences)
      .values({ userId: session.sub, ...cleanPrefs })
      .onConflictDoUpdate({ target: userPreferences.userId, set: cleanPrefs });
  }

  return NextResponse.json({ ok: true });
}