import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, userProfiles, userPreferences } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { LIMITS, clientIp, hit, retryAfter, tooMany } from "@/lib/auth/rate-limit";
import { createSessionToken, setSessionCookie } from "@/lib/auth/session";
import { invalid, isUniqueViolation } from "@/lib/api/respond";
import { newPassword } from "@/lib/forms/schemas";

const schema = z.object({
  email: z.string().trim().toLowerCase().max(254, "That email address is too long").email("Enter a valid email address"),
  password: newPassword,
  displayName: z.string({ error: "Enter your full name" }).trim().min(2, "Enter your full name").max(120, "Keep your name under 120 characters"),
});

const TAKEN = "An account with this email already exists. Sign in instead.";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const ipKey = ip ? `register:${ip}` : null;
  const wait = retryAfter(ipKey, LIMITS.registerIp);
  if (wait > 0) return tooMany(wait);

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);

  const { email, password, displayName } = parsed.data;

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    return NextResponse.json({ error: TAKEN }, { status: 409 });
  }

  const adminEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const role = adminEmail && email === adminEmail ? ("admin" as const) : ("user" as const);

  hit(ipKey, LIMITS.registerIp);
  const passwordHash = await hashPassword(password);

  let user: typeof users.$inferSelect;
  try {
    // The account, its profile and its preferences exist together or not at all.
    user = await db.transaction(async (tx) => {
      const [created] = await tx.insert(users).values({ email, passwordHash, role }).returning();
      await tx.insert(userProfiles).values({ userId: created.id, displayName: displayName ?? null, country: null });
      await tx.insert(userPreferences).values({ userId: created.id });
      return created;
    });
  } catch (error) {
    // Two registrations for one address at the same moment.
    if (isUniqueViolation(error)) return NextResponse.json({ error: TAKEN }, { status: 409 });
    throw error;
  }

  const token = await createSessionToken({ sub: user.id, email: user.email, role: user.role });
  await setSessionCookie(token);

  return NextResponse.json({ user: { id: user.id, email: user.email, role: user.role } });
}
