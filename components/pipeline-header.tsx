import { JobStatusBadge, PageHeader } from "@/components/portal";
import { cn } from "@/lib/cn";
import { formatLocation } from "@/lib/format";
import type { JobStatus } from "@/lib/types/api";
import { Button } from "@radix-ui/themes";
import { Download, List, SquareKanban } from "lucide-react";
import Link from "next/link";

type PipelineJob = {
  id: string;
  slug: string;
  title: string;
  companyName: string;
  headcount: number;
  status?: JobStatus | null;
  neighborhood?: string | null;
  city?: string | null;
  region?: string | null;
};

const VIEWS = [
  { value: "board", label: "Board", path: "board", icon: SquareKanban },
  { value: "list", label: "List", path: "applications", icon: List },
] as const;

/**
 * The heading of a job's pipeline. The board and the list are two views of the same applicants, so
 * they share one heading: the job, its status and applicant count, the switch between the views and
 * the export.
 */
export function PipelineHeader({
  job,
  view,
  applicants,
  withdrawn,
}: {
  job: PipelineJob;
  view: (typeof VIEWS)[number]["value"];
  /** Applicants still in the pipeline; undefined while they load. */
  applicants?: number;
  withdrawn?: number;
}) {
  return (
    <PageHeader
      title={job.title}
      description={`${job.companyName} · ${formatLocation(job)} · ${job.headcount} ${job.headcount === 1 ? "position" : "positions"}`}
      back={{ href: "/dashboard/admin/jobs", label: "Jobs & pipelines" }}
      actions={
        <>
          <nav aria-label="Pipeline view" className="inline-flex rounded-[5px] border border-dash-line bg-dash-surface p-[3px]">
            {VIEWS.map((item) => {
              const Icon = item.icon;
              const current = item.value === view;
              return (
                <Link
                  key={item.value}
                  href={`/dashboard/admin/jobs/${job.slug}/${item.path}`}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "inline-flex h-[30px] items-center gap-1.5 rounded-[3px] px-2.5 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-champagne-ink",
                    current ? "bg-dash-text text-white" : "text-dash-muted-strong hover:bg-dash-bg hover:text-dash-text",
                  )}
                >
                  <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <Button asChild variant="outline">
            <a href={`/api/admin/applications/export?jobId=${job.id}`}>
              <Download size={15} strokeWidth={1.75} aria-hidden="true" />
              Export CSV
            </a>
          </Button>
        </>
      }
    >
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <JobStatusBadge status={job.status ?? "draft"} />
        {applicants === undefined ? null : (
          <span className="text-[13px] text-dash-muted-strong">
            {applicants} {applicants === 1 ? "applicant" : "applicants"}
            {withdrawn ? ` · ${withdrawn} withdrawn` : ""}
          </span>
        )}
      </div>
    </PageHeader>
  );
}
