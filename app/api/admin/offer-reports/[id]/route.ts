import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { invalid, isUuid, notFound } from "@/lib/api/respond";
import { isNextResponse, requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { offerReports } from "@/lib/db/schema";
import { REPORT_STATUSES } from "@/lib/forms/offer-report";

const schema = z.object({ status: z.enum(REPORT_STATUSES) });

/** Moves a report along: new, being checked, closed. */
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const { id } = await context.params;
  if (!isUuid(id)) return notFound();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalid(parsed.error);

  const [report] = await db.update(offerReports).set(parsed.data).where(eq(offerReports.id, id)).returning();
  return report ? NextResponse.json({ report }) : notFound();
}
