import { NextResponse } from "next/server";
import { and, between, inArray, isNotNull } from "drizzle-orm";
import { LIMITS, clientIp, hit, retryAfter, tooMany } from "@/lib/auth/rate-limit";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { publicJobsEnabled } from "@/lib/features";
import { formatDate, formatPay, isPast } from "@/lib/format";
import { jobReference, parseReference } from "@/lib/jobs/reference";

/** Is this job reference one of ours? Open to anyone. Shows only what the public job page shows; drafts are never found. */
export async function GET(request: Request) {
  const ip = clientIp(request);
  const key = ip ? `offer-check:${ip}` : null;
  const wait = retryAfter(key, LIMITS.offerCheckIp);
  if (wait > 0) return tooMany(wait);
  hit(key, LIMITS.offerCheckIp);

  const code = parseReference((new URL(request.url).searchParams.get("ref") ?? "").slice(0, 40));
  if (!code) return NextResponse.json({ error: "A reference looks like AWT-1A2B3C4D: AWT and eight letters or numbers." }, { status: 400 });

  const [job] = await db
    .select()
    .from(jobs)
    .where(
      and(
        between(jobs.id, `${code}-0000-0000-0000-000000000000`, `${code}-ffff-ffff-ffff-ffffffffffff`),
        inArray(jobs.status, ["published", "closed"]),
        isNotNull(jobs.publishedAt),
      ),
    )
    .limit(1);
  if (!job) return NextResponse.json({ found: false, reference: `AWT-${code.toUpperCase()}` });

  const deadline = job.applicationDeadline?.toISOString() ?? null;
  return NextResponse.json({
    found: true,
    reference: jobReference(job.id),
    title: job.title,
    companyName: job.companyName,
    city: job.city,
    pay: formatPay(job),
    open: job.status === "published" && !isPast(deadline),
    posted: formatDate(job.publishedAt!.toISOString()),
    href: publicJobsEnabled() ? `/jobs/${job.slug}` : null,
  });
}
