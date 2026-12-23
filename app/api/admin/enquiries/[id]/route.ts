import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { employerEnquiries } from "@/lib/db/schema";
import { invalid, isUuid, notFound } from "@/lib/api/respond";
import { isNextResponse, requireAdmin } from "@/lib/auth/guards";
import { ENQUIRY_STATUSES } from "@/lib/forms/enquiry";

const schema = z.object({ status: z.enum(ENQUIRY_STATUSES) });

/** Moves an enquiry along: new, in conversation, closed. */
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const { id } = await context.params;
  if (!isUuid(id)) return notFound();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalid(parsed.error);

  const [enquiry] = await db.update(employerEnquiries).set(parsed.data).where(eq(employerEnquiries.id, id)).returning();
  return enquiry ? NextResponse.json({ enquiry }) : notFound();
}
