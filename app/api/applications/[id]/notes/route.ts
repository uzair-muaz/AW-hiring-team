import { NextResponse } from "next/server";
import { z } from "zod";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { recruiterNotes, users } from "@/lib/db/schema";
import { isNextResponse, requireAdmin } from "@/lib/auth/guards";

const schema = z.object({ body: z.string().trim().min(1).max(2000) });
type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;
  const { id } = await context.params;
  const rows = await db
    .select({
      id: recruiterNotes.id,
      body: recruiterNotes.body,
      createdAt: recruiterNotes.createdAt,
      authorEmail: users.email,
    })
    .from(recruiterNotes)
    .leftJoin(users, eq(recruiterNotes.authorId, users.id))
    .where(eq(recruiterNotes.applicationId, id))
    .orderBy(asc(recruiterNotes.createdAt));

  return NextResponse.json({
    notes: rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })),
  });
}

export async function POST(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { id } = await context.params;
  await db.insert(recruiterNotes).values({
    applicationId: id,
    authorId: admin.sub,
    body: parsed.data.body,
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}