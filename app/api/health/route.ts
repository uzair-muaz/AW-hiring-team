import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { applications, employerEnquiries, interviews, jobs, offerReports, userProfiles, users } from "@/lib/db/schema";

/**
 * Is the app up, and does the database hold every table and column this version reads? Selecting no rows
 * from each table fails when a deploy is ahead of the database, which "select 1" would not notice.
 */
export async function GET() {
  try {
    await Promise.all([users, userProfiles, jobs, applications, employerEnquiries, interviews, offerReports].map((table) => db.select().from(table).limit(0)));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Health check failed", error instanceof Error ? (error.cause ?? error.message) : error);
    // 42703 and 42P01: a column or a table is missing. `npm run db:setup` adds them.
    const code = (error as { cause?: { code?: string } }).cause?.code;
    const behind = code === "42703" || code === "42P01";
    return NextResponse.json({ ok: false, error: behind ? "Database schema is behind this version." : "Database unreachable" }, { status: 503 });
  }
}
