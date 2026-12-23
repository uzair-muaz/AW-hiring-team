/**
 * The parts of the product that only work when their environment values are set. When the values
 * are missing the feature is switched off everywhere: its buttons are not shown and its routes
 * refuse. Nothing here is a secret; these are yes/no answers that are safe to send to the browser.
 *
 * Read these at request time (inside a route handler, or after `await connection()` in a page),
 * so a value added to the server's environment takes effect without a rebuild.
 */

/** "Continue with Google" on the sign-in and registration pages. Needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. */
export function googleSignInEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim());
}

/** The four values that point at a Cloudflare R2 bucket. */
export function r2Configured(): boolean {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  return Boolean(R2_ACCOUNT_ID?.trim() && R2_ACCESS_KEY_ID?.trim() && R2_SECRET_ACCESS_KEY?.trim() && R2_BUCKET?.trim());
}

/** Profile photos. Needs the R2 values, or UPLOADS_DIR for a folder on the server's own disk. */
export function photoUploadEnabled(): boolean {
  return r2Configured() || Boolean(process.env.UPLOADS_DIR?.trim());
}
