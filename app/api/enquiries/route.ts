import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { employerEnquiries, notifications, users } from "@/lib/db/schema";
import { invalid } from "@/lib/api/respond";
import { LIMITS, clientIp, hit, retryAfter, tooMany } from "@/lib/auth/rate-limit";
import { enquirySchema } from "@/lib/forms/enquiry";

/** An employer asks AW-TEAM to recruit. Open to anyone; it lands in the recruiters' portal and inbox. */
export async function POST(request: Request) {
  const ip = clientIp(request);
  const key = ip ? `enquiry:${ip}` : null;
  const wait = retryAfter(key, LIMITS.enquiryIp);
  if (wait > 0) return tooMany(wait);

  const body = await request.json().catch(() => null);
  // A field no person can see. Programs that fill in every box give themselves away, and are told all is well.
  if (body && typeof body === "object" && "website" in body && body.website) return NextResponse.json({ ok: true }, { status: 201 });

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error);
  const { headcount, ...values } = parsed.data;
  hit(key, LIMITS.enquiryIp);

  await db.transaction(async (tx) => {
    await tx.insert(employerEnquiries).values({
      ...values,
      phone: values.phone || null,
      country: values.country || null,
      industry: values.industry || null,
      timeline: values.timeline || null,
      headcount: headcount ? Number(headcount) : null,
    });
    const admins = await tx.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
    if (admins.length > 0) {
      await tx.insert(notifications).values(
        admins.map((admin) => ({
          userId: admin.id,
          title: "New employer enquiry",
          body: `${values.companyName} is looking for: ${values.roles.slice(0, 120)}.`,
          href: "/dashboard/admin/enquiries",
        })),
      );
    }
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
