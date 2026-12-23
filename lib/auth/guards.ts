import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getSession, type SessionPayload } from "./session";

export async function requireSession(): Promise<
  SessionPayload | NextResponse
> {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session;
}

export function isNextResponse(
  value: SessionPayload | NextResponse,
): value is NextResponse {
  return value instanceof NextResponse;
}

/**
 * Recruiter-only routes. The role in the session cookie was true when it was issued, up to a week
 * ago, so it is checked against the database: someone who has since lost the role is refused.
 */
export async function requireAdmin(): Promise<SessionPayload | NextResponse> {
  const session = await requireSession();
  if (isNextResponse(session)) return session;
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const [user] = await db.select({ role: users.role }).from(users).where(eq(users.id, session.sub)).limit(1);
  if (user?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return session;
}
