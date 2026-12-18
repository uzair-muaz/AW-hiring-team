import { NextResponse } from "next/server";
import postgres from "postgres";

export async function GET() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    return NextResponse.json(
      { ok: false, error: "DATABASE_URL missing" },
      { status: 503 },
    );
  }
  try {
    const sql = postgres(url, { max: 1, connect_timeout: 5 });
    await sql`SELECT 1`;
    await sql.end();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Database unreachable" }, {
      status: 503,
    });
  }
}