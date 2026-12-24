import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { PublicJob } from "@/lib/jobs/public";

/** "New" and "Closing soon" come from real dates (lib/jobs/public.ts), never from a wish to look busy. */
export function JobBadge({ badge }: { badge: NonNullable<PublicJob["badge"]> }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center px-2 text-[11px] font-semibold uppercase leading-none tracking-[0.12em]",
        badge === "New" ? "bg-champagne text-midnight" : "bg-midnight text-porcelain",
      )}
    >
      {badge}
    </span>
  );
}

/** Published roles as rows on the porcelain ground. The whole row opens the role; no account is needed. */
export function JobRows({ jobs, heading: Heading = "h3", className }: { jobs: PublicJob[]; heading?: "h2" | "h3"; className?: string }) {
  // A tag on nearly every row tells nobody anything, so "New" shows only while most roles are older.
  const mostlyNew = jobs.filter((job) => job.badge === "New").length * 2 > jobs.length;
  return (
    <ul className={cn("border-t border-midnight/20", className)}>
      {jobs.map((job) => (
        <li
          key={job.slug}
          className="group relative grid gap-x-8 gap-y-4 border-b border-midnight/20 py-7 transition-colors duration-300 hover:bg-white/60 lg:grid-cols-12 lg:py-8"
        >
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Heading className="t-display-sm">
                <Link href={`/jobs/${job.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-midnight">
                  {job.title}
                </Link>
              </Heading>
              {job.badge && !(mostlyNew && job.badge === "New") ? <JobBadge badge={job.badge} /> : null}
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-midnight/70">
              {job.companyName} · {job.category}
              {job.experienceNone || job.housing ? (
                <span className="block font-medium text-midnight/85">
                  {[job.experienceNone && "No experience needed", job.housing && "Accommodation provided"].filter(Boolean).join(" · ")}
                </span>
              ) : null}
            </p>
          </div>
          <p className="max-w-[46ch] text-[15px] leading-relaxed text-midnight/75 lg:col-span-4">{job.summary}</p>
          <div className="flex items-end justify-between gap-4 text-[14px] leading-relaxed text-midnight/70 lg:col-span-3 lg:items-start">
            <div>
              {job.pay ? <p className="text-[16px] font-semibold tabular-nums text-midnight">{job.pay}</p> : null}
              <p>{job.location}</p>
              <p>{job.type}</p>
              <p className="mt-1.5 flex items-center gap-2 font-medium text-dash-success">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-dash-success" />
                {job.closes ? `Open until ${job.closes}` : "Open for applications"}
              </p>
            </div>
            <ArrowUpRight
              aria-hidden="true"
              strokeWidth={1.5}
              className="size-5 shrink-0 text-midnight transition-transform duration-300 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
