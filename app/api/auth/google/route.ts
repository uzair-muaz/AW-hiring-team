import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import {
  GOOGLE_NEXT_COOKIE,
  GOOGLE_STATE_COOKIE,
  googleConfigured,
  googleRedirectUri,
  safeNext,
} from "@/lib/auth/google";

const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 600,
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));

  if (!googleConfigured()) {
    const login = new URL("/login", url.origin);
    login.searchParams.set("error", "google_unconfigured");
    login.searchParams.set("next", next);
    return NextResponse.redirect(login);
  }

  const state = randomBytes(32).toString("hex");
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
  auth.searchParams.set("redirect_uri", googleRedirectUri(url.origin));
  auth.searchParams.set("response_type", "code");
  auth.searchParams.set("scope", "openid email profile");
  auth.searchParams.set("state", state);
  auth.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(auth);
  response.cookies.set(GOOGLE_STATE_COOKIE, state, cookieBase);
  response.cookies.set(GOOGLE_NEXT_COOKIE, next, cookieBase);
  return response;
}
