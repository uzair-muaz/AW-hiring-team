import { NextResponse } from "next/server";
import { z } from "zod";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { recruiterNotes, users } from "@/lib/db/schema";
import { isNextResponse, requireAdmin } from "@/lib/auth/guards";
import { invalid, isForeignKeyViolation, isUuid, notFound } from "@/lib/api/respond";
import { NOTE_MAX } from "@/lib/forms/rules";

const schema = z.object({
  body: z.string().trim().min(1, "Write the note first").max(NOTE_MAX, `Keep the note under ${NOTE_MAX.toLocaleString("en")} characters`),
});
type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;
  const { id } = await context.params;
  if (!isUuid(id)) return notFound();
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
  if (!parsed.success) return invalid(parsed.error);
  const { id } = await context.params;
  if (!isUuid(id)) return notFound();
  try {
    await db.insert(recruiterNotes).values({
      applicationId: id,
      authorId: admin.sub,
      body: parsed.data.body,
    });
  } catch (error) {
    if (isForeignKeyViolation(error)) return notFound();
    throw error;
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
