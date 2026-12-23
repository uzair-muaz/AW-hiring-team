import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { isNextResponse, requireSession } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { userProfiles } from "@/lib/db/schema";
import { getObject } from "@/lib/storage";

type RouteContext = { params: Promise<{ userId: string }> };

/** A profile photo. Only its owner and the recruitment team can see it. */
export async function GET(_request: Request, context: RouteContext) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const { userId } = await context.params;
  if (!z.string().uuid().safeParse(userId).success) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (session.sub !== userId && session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [row] = await db
    .select({ photoKey: userProfiles.photoKey })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  if (!row?.photoKey) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const stored = await getObject(row.photoKey).catch(() => null);
  if (!stored) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return new NextResponse(stored.body, {
    headers: {
      "Content-Type": stored.contentType,
      "Content-Length": String(stored.body.byteLength),
      // Private to this browser; the address changes whenever the photo does.
      "Cache-Control": "private, max-age=604800, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}
