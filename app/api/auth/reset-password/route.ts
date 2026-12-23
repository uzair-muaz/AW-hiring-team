import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { invalid } from "@/lib/api/respond";
import { hashPassword } from "@/lib/auth/password";
import { LIMITS, clientIp, hit, retryAfter, tooMany } from "@/lib/auth/rate-limit";
import { userForResetToken } from "@/lib/auth/reset-token";
import { newPassword } from "@/lib/forms/schemas";

const schema = z.object({ token: z.string().min(1).max(2000), newPassword });

const EXPIRED = "This link has expired or has already been used. Ask for a new one.";

/** Sets a new password from the link in a reset email. The person then signs in with it. */
export async function POST(request: Request) {
  const ip = clientIp(request);
  const key = ip ? `reset-use:${ip}` : null;
  const wait = retryAfter(key, LIMITS.resetIp);
  if (wait > 0) return tooMany(wait);

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalid(parsed.error);

  const user = await userForResetToken(parsed.data.token);
  if (!user) {
    hit(key, LIMITS.resetIp);
    return NextResponse.json({ error: EXPIRED, expired: true }, { status: 400 });
  }

  // The old hash is part of the condition, so of two requests with one link only the first succeeds.
  const changed = await db
    .update(users)
    .set({ passwordHash: await hashPassword(parsed.data.newPassword) })
    .where(and(eq(users.id, user.id), eq(users.passwordHash, user.passwordHash)))
    .returning({ id: users.id });
  if (changed.length === 0) return NextResponse.json({ error: EXPIRED, expired: true }, { status: 400 });

  return NextResponse.json({ ok: true });
}
