import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { googleSignInEnabled } from "@/lib/features";
import { LIMITS, clear, clientIp, hit, retryAfter, tooMany } from "@/lib/auth/rate-limit";
import { createSessionToken, setSessionCookie } from "@/lib/auth/session";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
});

/** One answer for every failure, so the form never confirms which emails have an account. */
const wrong = () =>
  googleSignInEnabled()
    ? "That email and password do not match. If you registered with Google, use “Continue with Google”."
    : "That email and password do not match.";

/** A valid hash of nothing anyone knows: verified against when there is no account, so both cases take as long. */
const DUMMY_HASH = "$2b$12$qU6t40VHV.7SDgC4bY7OIOpxe912yKoTqDoYpqjZutkvkaOZBsmde";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter your email address and your password." }, { status: 400 });
  }
  const { email, password } = parsed.data;

  const ip = clientIp(request);
  // Without a known address the per-account count is shared by everyone trying that email.
  const accountKey = `login:${ip ?? "any"}:${email}`;
  const ipKey = ip ? `login:${ip}` : null;
  const wait = Math.max(retryAfter(accountKey, LIMITS.loginAccount), retryAfter(ipKey, LIMITS.loginIp));
  if (wait > 0) return tooMany(wait);

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const matches = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH).catch(() => false);

  if (!user?.passwordHash || !matches) {
    hit(accountKey, LIMITS.loginAccount);
    hit(ipKey, LIMITS.loginIp);
    return NextResponse.json({ error: wrong() }, { status: 401 });
  }

  clear(accountKey);
  const token = await createSessionToken({ sub: user.id, email: user.email, role: user.role });
  await setSessionCookie(token);

  return NextResponse.json({ user: { id: user.id, email: user.email, role: user.role } });
}
