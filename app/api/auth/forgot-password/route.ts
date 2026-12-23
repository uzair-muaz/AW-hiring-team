import { after, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { invalid, notFound } from "@/lib/api/respond";
import { LIMITS, clientIp, hit, retryAfter, tooMany } from "@/lib/auth/rate-limit";
import { RESET_MINUTES, createResetToken } from "@/lib/auth/reset-token";
import { sendEmail } from "@/lib/email";
import { emailEnabled } from "@/lib/features";
import { forgotPasswordSchema } from "@/lib/forms/schemas";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";

/**
 * Sends a link that sets a new password. The answer is the same whether or not the address has an
 * account, and the work happens after it is sent, so neither the words nor the timing tell.
 */
export async function POST(request: Request) {
  if (!emailEnabled()) return notFound();

  const parsed = forgotPasswordSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalid(parsed.error);
  const email = parsed.data.email.toLowerCase();

  const ip = clientIp(request);
  const ipKey = ip ? `reset:${ip}` : null;
  const accountKey = `reset:${email}`;
  const wait = Math.max(retryAfter(ipKey, LIMITS.resetIp), retryAfter(accountKey, LIMITS.resetAccount));
  if (wait > 0) return tooMany(wait);
  hit(ipKey, LIMITS.resetIp);
  hit(accountKey, LIMITS.resetAccount);

  after(async () => {
    try {
      const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (!user) return;
      const base = siteUrl();
      const text = user.passwordHash
        ? `Someone asked to reset the password of your ${site.name} account.\n\nChoose a new password here. The link works once, for ${RESET_MINUTES} minutes:\n${base}/reset-password?token=${await createResetToken({ id: user.id, passwordHash: user.passwordHash })}\n\nIf this was not you, ignore this email. Your password stays as it is.`
        : `Someone asked to reset the password of your ${site.name} account.\n\nYour account has no password: you sign in with Google. Use "Continue with Google" here:\n${base}/login\n\nIf this was not you, ignore this email.`;
      await sendEmail({ to: user.email, subject: `Reset your ${site.name} password`, text });
    } catch (error) {
      console.error("Password reset email was not sent", error);
    }
  });

  return NextResponse.json({ ok: true });
}
