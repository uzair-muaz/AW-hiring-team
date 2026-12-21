import { NextResponse } from "next/server";
import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { savedSearches } from "@/lib/db/schema";
import { isNextResponse, requireSession } from "@/lib/auth/guards";

const schema = z.object({
  name: z.string().min(2).max(80),
  q: z.string().optional(),
  category: z.string().optional(),
  workMode: z.string().optional(),
  remoteOnly: z.boolean().optional(),
  shift: z.string().optional(),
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
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const [row] = await db
    .insert(savedSearches)
    .values({
      userId: session.sub,
      name: parsed.data.name,
      filters: {
        q: parsed.data.q,
        category: parsed.data.category,
        workMode: parsed.data.workMode,
        remoteOnly: parsed.data.remoteOnly,
        shift: parsed.data.shift,
        hiringThisWeek: parsed.data.hiringThisWeek,
      },
    })
    .returning();

  return NextResponse.json({ id: row.id }, { status: 201 });
}