import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userPreferences, userProfiles, users } from "@/lib/db/schema";
import { requireSession, isNextResponse } from "@/lib/auth/guards";
import { photoUrl, storageReady } from "@/lib/storage";
import type { UserMe } from "@/lib/types/api";

export async function GET() {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      role: users.role,
      passwordHash: users.passwordHash,
      googleSub: users.googleSub,
    })
    .from(users)
    .where(eq(users.id, session.sub))
    .limit(1);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, user.id))
    .limit(1);

  const [prefs] = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userId, user.id))
    .limit(1);

  const payload: UserMe = {
    id: user.id,
    email: user.email,
    role: user.role,
    signIn: user.passwordHash && user.googleSub ? "both" : user.googleSub ? "google" : "password",
    features: { photoUpload: storageReady },
    profile: profile
      ? {
          displayName: profile.displayName,
          photoUrl: photoUrl(user.id, profile.photoKey),
          headline: profile.headline,
          about: profile.about,
          phone: profile.phone,
          neighborhood: profile.neighborhood,
          languages: profile.languages ?? [],
          city: profile.city,
          region: profile.region,
          country: profile.country,
          lat: profile.lat,
          lng: profile.lng,
          skills: profile.skills ?? [],
          yearsExperience: profile.yearsExperience,
        }
      : null,
    preferences: prefs
      ? {
          workModes: prefs.workModes ?? [],
          employmentTypes: prefs.employmentTypes ?? [],
          categories: prefs.categories ?? [],
          shifts: prefs.shifts ?? [],
          salaryMin: prefs.salaryMin,
          salaryMax: prefs.salaryMax,
          openToRelocate: prefs.openToRelocate ?? false,
        }
      : null,
  };

  return NextResponse.json(payload);
}