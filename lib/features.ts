import { siteUrl } from "@/lib/site-url";

/**
 * Features that need environment values. Without them their buttons are hidden and their routes refuse.
 * Read these at request time (in a route handler or after `await connection()`), so no rebuild is needed.
 */

/** "Continue with Google" on the sign-in and registration pages. Needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. */
export function googleSignInEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim());
}

/** Published jobs on the public site. Off unless LANDING_JOBS=on, because a seeded database holds sample jobs. */
export function publicJobsEnabled(): boolean {
  return process.env.LANDING_JOBS === "on";
}

/** Emails the app sends itself: password reset links. Needs RESEND_API_KEY, EMAIL_FROM and a known site address. */
export function emailEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim() && siteUrl());
}

/** The four values that point at a Cloudflare R2 bucket. */
export function r2Configured(): boolean {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  return Boolean(R2_ACCOUNT_ID?.trim() && R2_ACCESS_KEY_ID?.trim() && R2_SECRET_ACCESS_KEY?.trim() && R2_BUCKET?.trim());
}
