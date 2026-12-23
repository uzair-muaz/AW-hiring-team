import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { employerEnquiries } from "@/lib/db/schema";
import { isNextResponse, requireAdmin } from "@/lib/auth/guards";

export async function GET() {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const enquiries = await db.select().from(employerEnquiries).orderBy(desc(employerEnquiries.createdAt)).limit(200);
  return NextResponse.json({ enquiries });
}
