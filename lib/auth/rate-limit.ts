/**
 * A small in-memory limiter for the sign-in, register and password routes: it slows password
 * guessing and stops the (deliberately slow) password hash being used to exhaust the server.
 *
 * It counts per server process. On a single server that is the whole picture; on a host that runs
 * many short-lived instances, add the platform's own rate limiting in front as well.
 */
type Window = { count: number; resetAt: number };
const windows = new Map<string, Window>();
const MAX_KEYS = 20_000;

export type Limit = { limit: number; windowMs: number };

/** Seconds to wait when the key is over its limit, otherwise 0. Does not count the call. A null key is never limited. */
export function retryAfter(key: string | null, { limit }: Limit): number {
  if (!key) return 0;
  const now = Date.now();
  const entry = windows.get(key);
  if (!entry || entry.resetAt <= now) return 0;
  return entry.count >= limit ? Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) : 0;
}

/** Count one event against the key. */
export function hit(key: string | null, { windowMs }: Limit): void {
  if (!key) return;
  const now = Date.now();
  const entry = windows.get(key);
  if (!entry || entry.resetAt <= now) {
    if (windows.size >= MAX_KEYS) prune(now);
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  entry.count += 1;
}

export function clear(key: string): void {
  windows.delete(key);
}

function prune(now: number) {
  for (const [key, entry] of windows) {
    if (entry.resetAt <= now) windows.delete(key);
  }
  if (windows.size >= MAX_KEYS) windows.clear();
}

/** Loopback and private ranges: the address of this machine or of a proxy next to it, not of a visitor. */
const NOT_A_VISITOR = /^(::1$|::ffff:127\.|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|f[cd][0-9a-f]{2}:|fe80:)/i;

/**
 * The visitor's address as the proxy in front of the app reports it, or null when it is not known.
 * `x-real-ip` is preferred because the proxy sets it itself; the first entry of `x-forwarded-for`
 * is the fallback. Next.js fills in the connecting address when neither is sent, so on a host that
 * does not forward addresses (and in local development) that value is the proxy or this machine:
 * such addresses count as "not known". Limits that count per address are skipped then, because
 * treating every visitor as one address would let a handful of people lock everyone else out.
 */
export function clientIp(request: Request): string | null {
  const address = request.headers.get("x-real-ip")?.trim() || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return address && !NOT_A_VISITOR.test(address) ? address : null;
}

export const LIMITS = {
  /** Wrong passwords for one account from one address. */
  loginAccount: { limit: 8, windowMs: 10 * 60_000 },
  /** Wrong passwords from one address, whatever the account. */
  loginIp: { limit: 40, windowMs: 10 * 60_000 },
  /** New accounts from one address. Generous, because a mobile network can put many people behind one. */
  registerIp: { limit: 40, windowMs: 60 * 60_000 },
  /** Password reset emails to one address, and requests from one visitor. */
  resetAccount: { limit: 3, windowMs: 60 * 60_000 },
  resetIp: { limit: 20, windowMs: 60 * 60_000 },
  /** Employer enquiries from one visitor. */
  enquiryIp: { limit: 6, windowMs: 60 * 60_000 },
  /** Job references looked up, and false offers reported, by one visitor. */
  offerCheckIp: { limit: 60, windowMs: 10 * 60_000 },
  offerReportIp: { limit: 6, windowMs: 60 * 60_000 },
  /** Wrong current passwords when changing a password. */
  passwordChange: { limit: 6, windowMs: 10 * 60_000 },
} as const satisfies Record<string, Limit>;

export function tooMany(seconds: number) {
  const minutes = Math.ceil(seconds / 60);
  return Response.json(
    { error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` },
    { status: 429, headers: { "Retry-After": String(seconds) } },
  );
}
