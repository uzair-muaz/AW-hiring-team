import { NextResponse } from "next/server";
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

export async function requireAdmin(): Promise<SessionPayload | NextResponse> {
  const session = await requireSession();
  if (isNextResponse(session)) return session;
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return session;
}