/**
 * Where to send someone after sign-in. Only a path on this site is accepted. Anything that could
 * leave it (an absolute address, `//host`, a backslash, a control character that the browser would
 * strip to reveal one of those) falls back to the dashboard.
 */
export function safeNext(value: string | null | undefined): string {
  const fallback = "/dashboard";
  if (!value || value.length > 2000 || !value.startsWith("/") || value.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    // The final word goes to the URL parser, which is what the browser will use.
    const base = "https://portal.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
