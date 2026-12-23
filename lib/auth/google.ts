import { NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userPreferences, userProfiles, users } from "@/lib/db/schema";
import { createSessionToken } from "@/lib/auth/session";
import { SESSION_COOKIE, SESSION_MAX_AGE_SEC } from "@/lib/auth/constants";

export const GOOGLE_STATE_COOKIE = "ha_google_state";
export const GOOGLE_NEXT_COOKIE = "ha_google_next";

const googleCerts = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);

export { googleSignInEnabled as googleConfigured } from "@/lib/features";

export { safeNext } from "./next-path";

export function googleRedirectUri(origin: string) {
  return `${origin}/api/auth/google/callback`;
}

type GoogleIdentity = {
  sub: string;
  email: string;
  name: string | null;
};

export async function exchangeGoogleCode(code: string, redirectUri: string): Promise<GoogleIdentity> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Google sign-in is not configured");
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) {
    throw new Error("Google token exchange failed");
  }

  const tokens = (await tokenResponse.json()) as { id_token?: string };
  if (!tokens.id_token) {
    throw new Error("Google did not return an identity token");
  }

  const { payload } = await jwtVerify(tokens.id_token, googleCerts, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: clientId,
  });

  const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
  const verified = payload.email_verified === true || payload.email_verified === "true";
  if (!payload.sub || !email || !verified) {
    throw new Error("Google did not confirm this email");
  }

  return {
    sub: payload.sub,
    email,
    name: typeof payload.name === "string" ? payload.name : null,
  };
}

export async function signInWithGoogle(identity: GoogleIdentity) {
  const [byGoogle] = await db
    .select()
    .from(users)
    .where(eq(users.googleSub, identity.sub))
    .limit(1);

  if (byGoogle) return sessionToken(byGoogle);

  const [byEmail] = await db
    .select()
    .from(users)
    .where(eq(users.email, identity.email))
    .limit(1);

  if (byEmail) {
    if (byEmail.googleSub && byEmail.googleSub !== identity.sub) {
      throw new Error("This email is already linked to another Google account");
    }
    // Google has verified this address; a password on the account has not been verified by anyone.
    // Someone could have registered the address first to wait for its real owner, so the first
    // Google sign-in takes the account over: the old password stops working.
    await db.update(users).set({ googleSub: identity.sub, passwordHash: null }).where(eq(users.id, byEmail.id));
    return sessionToken(byEmail);
  }

  const created = await db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        email: identity.email,
        googleSub: identity.sub,
        role: "user",
      })
      .returning();
    await tx.insert(userProfiles).values({ userId: user.id, displayName: identity.name?.slice(0, 120) ?? null, country: null });
    await tx.insert(userPreferences).values({ userId: user.id });
    return user;
  });
  return sessionToken(created);
}

function sessionToken(user: { id: string; email: string; role: "user" | "admin" }) {
  return createSessionToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });
}

export function applySessionCookie(response: NextResponse, token: string) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}
