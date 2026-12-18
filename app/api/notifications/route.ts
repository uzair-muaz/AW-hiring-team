import { NextResponse } from "next/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { notifications } from "@/lib/db/schema";
import { isNextResponse, requireSession } from "@/lib/auth/guards";

export async function GET() {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const rows = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, session.sub))
    .orderBy(desc(notifications.createdAt))
    .limit(30);

  const unread = rows.filter((n) => !n.readAt).length;

  return NextResponse.json({
    unread,
    notifications: rows.map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      href: n.href,
      read: !!n.readAt,
      createdAt: n.createdAt.toISOString(),
    })),
  });
}

export async function PATCH() {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(eq(notifications.userId, session.sub), isNull(notifications.readAt)),
    );

  return NextResponse.json({ ok: true });
}