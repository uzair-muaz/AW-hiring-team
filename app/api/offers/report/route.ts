import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { invalid } from "@/lib/api/respond";
import { LIMITS, clientIp, hit, retryAfter, tooMany } from "@/lib/auth/rate-limit";
import { db } from "@/lib/db";
import { notifications, offerReports, users } from "@/lib/db/schema";
import { offerReportSchema } from "@/lib/forms/offer-report";

/** Someone was offered a job in AW-TEAM's name and doubts it. Open to anyone, with or without a name. */
export async function POST(request: Request) {
  const ip = clientIp(request);
  const key = ip ? `offer-report:${ip}` : null;
  const wait = retryAfter(key, LIMITS.offerReportIp);
  if (wait > 0) return tooMany(wait);

  const body = await request.json().catch(() => null);
  // A field no person can see, as on the enquiry form: whatever fills it in is told all is well.
  if (body && typeof body === "object" && "website" in body && body.website) return NextResponse.json({ ok: true }, { status: 201 });

  const parsed = offerReportSchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);
  const { reference, reporterName, reporterContact, ...values } = parsed.data;
  hit(key, LIMITS.offerReportIp);

  await db.transaction(async (tx) => {
    await tx.insert(offerReports).values({ ...values, reference: reference || null, reporterName: reporterName || null, reporterContact: reporterContact || null });
    const admins = await tx.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
    if (admins.length > 0) {
      await tx.insert(notifications).values(
        admins.map((admin) => ({
          userId: admin.id,
          title: "Offer reported",
          body: `${values.askedForMoney ? "Asked for money. " : ""}Offer from: ${values.source.slice(0, 120)}.`,
          href: "/dashboard/admin/reports",
        })),
      );
    }
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
