import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";

const PUBLIC_PATHS = new Set([
  "/",
  "/login",
  "/register",
  "/api/auth/login",
  "/api/auth/register",
  "/api/health",
  "/api/enquiries",
  "/api/offers/check",
  "/api/offers/report",
]);

/**
 * Runs before the portal's pages and the API. It only checks that a session cookie is present:
 * signed-out visitors go to the sign-in page (and come back afterwards), signed-out API calls
 * get a 401. The session itself, and the recruiter role, are verified in the route handlers.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    PUBLIC_PATHS.has(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  const isApi = pathname.startsWith("/api");
  const needsAuth =
    pathname.startsWith("/dashboard") ||
    (isApi &&
      !pathname.startsWith("/api/auth") &&
      pathname !== "/api/health");

  if (!needsAuth) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    if (isApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const login = new URL("/login", request.url);
    login.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};