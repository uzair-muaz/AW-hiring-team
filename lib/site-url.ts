/**
 * The site's own address, without a trailing slash, for link previews, canonical addresses and links
 * in emails. NEXT_PUBLIC_SITE_URL wins; on Vercel the project's production domain is used, which
 * Vercel supplies without the "https://". It is never taken from the request: a visitor chooses the
 * Host header, and a password reset link must not go to an address a visitor chose.
 */
export function siteUrl(): string | undefined {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "");
  return url.replace(/\/+$/, "") || undefined;
}
