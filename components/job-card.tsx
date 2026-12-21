import { Clock, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { Tag } from "@/components/portal";
import { SHIFT_LABEL } from "@/lib/forms/schemas";
import { formatAgo, formatLocation, payParts } from "@/lib/format";
import type { JobListItem } from "@/lib/types/api";

/** A list of roles: one bordered surface, one row per role. */
export function JobList({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y divide-dash-border rounded-md border border-dash-border bg-dash-surface">{children}</ul>;
}

/**
 * One role in a list. The whole row opens the role; `action` sits beside it for things like
 * removing a saved job. `reasons` says why this role is shown to this candidate.
 */
export function JobCard({ job, reasons = [], action }: { job: JobListItem; reasons?: string[]; action?: React.ReactNode }) {
  const pay = payParts(job);
  const shift = job.shift ? `${SHIFT_LABEL[job.shift] ?? job.shift} shift` : null;
  return (
    <li className="flex items-stretch first:rounded-t-md last:rounded-b-md">
      <Link
        href={`/dashboard/jobs/${job.slug}`}
        className="group flex min-w-0 flex-1 flex-col gap-3 px-5 py-4 transition-colors hover:bg-dash-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-champagne-ink sm:flex-row sm:items-start sm:gap-6"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h3 className="text-[15px] font-semibold leading-snug text-dash-text group-hover:underline group-hover:decoration-dash-line group-hover:underline-offset-4">
              {job.title}
            </h3>
            {job.applied ? <Tag tone="success">Applied</Tag> : null}
            {job.saved ? <Tag tone="neutral">Saved</Tag> : null}
            {job.hiringThisWeek ? <Tag tone="accent">Hiring this week</Tag> : null}
          </div>
          <p className="mt-0.5 text-[13px] text-dash-muted-strong">
            {job.companyName} · {job.category}
          </p>
          <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-dash-text">
            <li className="inline-flex items-center gap-1.5">
              <MapPin size={14} strokeWidth={1.6} aria-hidden="true" className="text-dash-muted" />
              {formatLocation(job)}
            </li>
            {shift || job.hoursPerWeek ? (
              <li className="inline-flex items-center gap-1.5">
                <Clock size={14} strokeWidth={1.6} aria-hidden="true" className="text-dash-muted" />
                {[shift, job.hoursPerWeek ? `${job.hoursPerWeek} hrs a week` : null].filter(Boolean).join(" · ")}
              </li>
            ) : null}
            {job.headcount > 1 ? (
              <li className="inline-flex items-center gap-1.5">
                <Users size={14} strokeWidth={1.6} aria-hidden="true" className="text-dash-muted" />
                {job.headcount} positions
              </li>
            ) : null}
          </ul>
          {reasons.length > 0 ? (
            <p className="mt-2.5 text-[12.5px] font-medium text-champagne-ink">{reasons.join(" · ")}</p>
          ) : null}
        </div>
        <div className="shrink-0 sm:min-w-[150px] sm:text-right">
          {pay ? (
            <p className="text-[15px] font-semibold tabular-nums text-dash-text">
              {pay.amount}
              <span className="ml-1.5 text-[12.5px] font-normal text-dash-muted-strong sm:ml-0 sm:block">{pay.unit}</span>
            </p>
          ) : (
            <p className="text-[13px] text-dash-muted-strong">Pay on request</p>
          )}
          <p className="mt-1 text-[12.5px] text-dash-muted">
            {job.publishedAt ? `Posted ${formatAgo(job.publishedAt)}` : "Not published"}
          </p>
        </div>
      </Link>
      {action ? <div className="flex shrink-0 items-center border-l border-dash-border px-3">{action}</div> : null}
    </li>
  );
}
