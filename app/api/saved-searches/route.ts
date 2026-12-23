import { NextResponse } from "next/server";
import { z } from "zod";
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { savedSearches } from "@/lib/db/schema";
import { isNextResponse, requireSession } from "@/lib/auth/guards";
import { invalid, isUuid } from "@/lib/api/respond";
import { ALERTS_MAX } from "@/lib/forms/rules";

const schema = z.object({
  name: z.string().trim().min(2, "Give the alert a name of at least 2 characters").max(80, "Keep the name under 80 characters"),
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  workMode: z.enum(["remote", "hybrid", "onsite"]).optional(),
  remoteOnly: z.boolean().optional(),
  shift: z.enum(["morning", "afternoon", "night", "weekend", "split"]).optional(),
  hiringThisWeek: z.boolean().optional(),
});

export async function GET() {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const rows = await db
    .select()
    .from(savedSearches)
    .where(eq(savedSearches.userId, session.sub))
    .orderBy(desc(savedSearches.createdAt));

  return NextResponse.json({
    searches: rows.map((row) => ({
      id: row.id,
      name: row.name,
      filters: row.filters,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  if (!data.q && !data.category && !data.shift && !data.hiringThisWeek) {
    return NextResponse.json({ error: "Set a search word or a filter first, so the alert has something to watch for." }, { status: 400 });
  }

  const [{ total }] = await db.select({ total: count() }).from(savedSearches).where(eq(savedSearches.userId, session.sub));
  if (total >= ALERTS_MAX) {
    return NextResponse.json({ error: `You can keep up to ${ALERTS_MAX} job alerts. Delete one to add another.` }, { status: 409 });
  }

  const [row] = await db
    .insert(savedSearches)
    .values({
      userId: session.sub,
      name: data.name,
      filters: {
        q: data.q || undefined,
        category: data.category || undefined,
        workMode: data.workMode,
        remoteOnly: data.remoteOnly,
        shift: data.shift,
        hiringThisWeek: data.hiringThisWeek,
      },
    })
    .returning();

  return NextResponse.json({ id: row.id }, { status: 201 });
}

/** Delete one of the signed-in person's own alerts. */
export async function DELETE(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  if (!isUuid(body?.id)) {
    return NextResponse.json({ error: "Choose an alert to delete." }, { status: 400 });
  }
  const removed = await db
    .delete(savedSearches)
    .where(and(eq(savedSearches.id, body.id), eq(savedSearches.userId, session.sub)))
    .returning({ id: savedSearches.id });
  if (removed.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
