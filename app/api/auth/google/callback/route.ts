import { NextResponse } from "next/server";
import {
  GOOGLE_NEXT_COOKIE,
  GOOGLE_STATE_COOKIE,
  applySessionCookie,
  exchangeGoogleCode,
  googleRedirectUri,
  safeNext,
  signInWithGoogle,
} from "@/lib/auth/google";

function fail(origin: string, code: string) {
  const login = new URL("/login", origin);
  login.searchParams.set("error", code);
  const response = NextResponse.redirect(login);
  response.cookies.delete(GOOGLE_STATE_COOKIE);
  response.cookies.delete(GOOGLE_NEXT_COOKIE);
  return response;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = request.headers.get("cookie") ?? "";
  const stateCookie = cookie.match(new RegExp(`(?:^|;\\s*)${GOOGLE_STATE_COOKIE}=([^;]+)`))?.[1];
  const nextCookie = cookie.match(new RegExp(`(?:^|;\\s*)${GOOGLE_NEXT_COOKIE}=([^;]+)`))?.[1];
  const next = safeNext(nextCookie ? decodeURIComponent(nextCookie) : null);

  if (url.searchParams.get("error") || !code || !state || !stateCookie || state !== stateCookie) {
    return fail(url.origin, url.searchParams.get("error") === "access_denied" ? "google_denied" : "google_failed");
  }

  let token: string;
  try {
    const identity = await exchangeGoogleCode(code, googleRedirectUri(url.origin));
    token = await signInWithGoogle(identity);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const codeName = message.includes("confirm this email") ? "google_unverified" : "google_failed";
    return fail(url.origin, codeName);
  }

  const response = NextResponse.redirect(new URL(next, url.origin));
  applySessionCookie(response, token);
  response.cookies.delete(GOOGLE_STATE_COOKIE);
  response.cookies.delete(GOOGLE_NEXT_COOKIE);
  return response;
}
