import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { isNextResponse, requireSession } from "@/lib/auth/guards";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { LIMITS, clear, hit, retryAfter, tooMany } from "@/lib/auth/rate-limit";
import { invalid } from "@/lib/api/respond";
import { newPassword } from "@/lib/forms/schemas";

const schema = z.object({
  currentPassword: z.string().max(200).optional(),
  newPassword,
});

/** Change the signed-in person's password, or set a first one on an account made with Google. */
export async function POST(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const key = `password:${session.sub}`;
  const wait = retryAfter(key, LIMITS.passwordChange);
  if (wait > 0) return tooMany(wait);

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalid(parsed.error);

  const [user] = await db.select().from(users).where(eq(users.id, session.sub)).limit(1);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (user.passwordHash) {
    const current = parsed.data.currentPassword ?? "";
    if (!current || !(await verifyPassword(current, user.passwordHash))) {
      hit(key, LIMITS.passwordChange);
      return NextResponse.json({ error: "Your current password is not right.", field: "currentPassword" }, { status: 400 });
    }
    if (current === parsed.data.newPassword) {
      return NextResponse.json({ error: "Choose a password you have not just used.", field: "newPassword" }, { status: 400 });
    }
  }

  clear(key);
  await db
    .update(users)
    .set({ passwordHash: await hashPassword(parsed.data.newPassword) })
    .where(eq(users.id, user.id));

  return NextResponse.json({ ok: true });
}
