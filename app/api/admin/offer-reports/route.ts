import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { isNextResponse, requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { offerReports } from "@/lib/db/schema";

export async function GET() {
  const admin = await requireAdmin();
  if (isNextResponse(admin)) return admin;

  const reports = await db.select().from(offerReports).orderBy(desc(offerReports.createdAt)).limit(200);
  return NextResponse.json({ reports });
}
