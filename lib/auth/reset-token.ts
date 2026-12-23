import { SignJWT, decodeJwt, jwtVerify } from "jose";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { secretKey } from "./session";

export const RESET_MINUTES = 30;
const AUDIENCE = "password-reset";

/**
 * The key a reset link is signed with: the server's secret and the account's present password hash.
 * Once the password changes the key changes, so a link works once and older links stop working,
 * without a table of tokens. It also means a reset link can never pass as a session, or the reverse.
 */
async function resetKey(passwordHash: string) {
  const hmac = await crypto.subtle.importKey("raw", new Uint8Array(secretKey()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", hmac, new TextEncoder().encode(`${AUDIENCE}:${passwordHash}`)));
}

export async function createResetToken(user: { id: string; passwordHash: string }) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${RESET_MINUTES}m`)
    .sign(await resetKey(user.passwordHash));
}

/** The account a reset link belongs to, or null when the link is wrong, used or out of date. */
export async function userForResetToken(token: string) {
  try {
    const { sub } = decodeJwt(token);
    if (!sub) return null;
    const [user] = await db.select().from(users).where(eq(users.id, sub)).limit(1);
    if (!user?.passwordHash) return null;
    await jwtVerify(token, await resetKey(user.passwordHash), { audience: AUDIENCE });
    return { ...user, passwordHash: user.passwordHash };
  } catch {
    return null;
  }
}
