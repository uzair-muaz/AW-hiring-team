"use client";

import { AdminGate } from "@/components/admin-gate";
import { INTERVIEW_TONE } from "@/components/interview";
import { APPLICATION_TONE, Avatar, EmptyState, Page, PageHeader, Panel, SkeletonRows, StatusBadge, table } from "@/components/portal";
import { APPLICATION_STATUS_LABEL } from "@/lib/application-status";
import { cn } from "@/lib/cn";
import { INTERVIEW_FORMAT_LABEL, INTERVIEW_RESPONSE_LABEL, interviewTime } from "@/lib/forms/interview";
import { formatLocation, formatRelative } from "@/lib/format";
import { useAdminJobs, useAdminStats } from "@/lib/hooks/queries";
import type { ApplicationStatus } from "@/lib/types/api";
import { Button } from "@radix-ui/themes";
import Link from "next/link";

const PIPELINE: ApplicationStatus[] = ["submitted", "under_review", "interview", "offered", "rejected"];

const BAR: Record<string, string> = {
  neutral: "bg-dash-field",
  info: "bg-dash-info",
  accent: "bg-champagne",
  success: "bg-dash-success",
  danger: "bg-dash-danger",
};

export default function AdminOverviewPage() {
  return (
    <AdminGate>
      <Overview />
    </AdminGate>
  );
}

function Overview() {
  const { data, isLoading } = useAdminStats();
  const jobs = useAdminJobs("published");

  const pipeline = data?.pipeline;
  const live = pipeline ? PIPELINE.reduce((total, status) => total + pipeline[status], 0) : 0;
  const busiest = [...(jobs.data?.jobs ?? [])].sort((a, b) => b.applicationCount - a.applicationCount).slice(0, 6);

  const tiles = [
    {
      label: "Open positions",
      value: data?.openPositions,
      note: data
        ? `${data.publishedJobs} published ${data.publishedJobs === 1 ? "job" : "jobs"}${data.draftJobs > 0 ? ` · ${data.draftJobs} in draft` : ""}`
        : "",
    },
    {
      label: "Applications this week",
      value: data?.applicationsWeek,
      note: data ? `${data.applicationsToday} today` : "",
    },
    {
      label: "At interview",
      value: pipeline?.interview,
      note: pipeline ? `${pipeline.under_review} under review` : "",
    },
    {
      label: "Offers made",
      value: pipeline?.offered,
      note: pipeline ? `${pipeline.rejected} not selected` : "",
    },
  ];

  return (
    <Page>
      <PageHeader
        title="Recruitment overview"
        description="Open roles, new applications and where candidates stand across every pipeline."
        actions={
          <Button asChild>
            <Link href="/dashboard/admin/jobs">Manage jobs</Link>
          </Button>
        }
      />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-dash-border bg-dash-border lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="bg-dash-surface px-5 py-4">
            <dt className="text-[13px] font-medium text-dash-muted-strong">{tile.label}</dt>
            <dd className="mt-1.5 text-[30px] font-semibold leading-none tabular-nums tracking-[-0.01em] text-dash-text">
              {isLoading ? <span className="text-dash-line">–</span> : (tile.value ?? 0)}
            </dd>
            <dd className="mt-2 min-h-[18px] text-[12.5px] text-dash-muted-strong">{tile.note}</dd>
          </div>
        ))}
      </dl>

      {data && data.nextInterviews.length > 0 ? (
        <Panel title="Next interviews" description="Times in Dubai." className="mt-6" flush>
          <ul className="divide-y divide-dash-border">
            {data.nextInterviews.map(({ id, applicantName, applicantEmail, jobTitle, jobSlug, interview }) => (
              <li key={id}>
                <Link
                  href={`/dashboard/admin/jobs/${jobSlug}/board`}
                  className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-5 py-3 transition-colors hover:bg-dash-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-champagne-ink"
                >
                  <span className="w-[136px] shrink-0 text-[14px] font-semibold tabular-nums text-dash-text">{interviewTime(interview.startsAt, "recruiter").short}</span>
                  <span className="min-w-0 flex-1 basis-[180px] text-[14px] text-dash-text">
                    {applicantName ?? applicantEmail}
                    <span className="block truncate text-[13px] text-dash-muted-strong">
                      {jobTitle} · {INTERVIEW_FORMAT_LABEL[interview.format]}
                    </span>
                  </span>
                  <span className={cn("text-[13px] font-medium", INTERVIEW_TONE[interview.response])}>{INTERVIEW_RESPONSE_LABEL[interview.response]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="Applications by stage" description={pipeline ? `${live} live · ${pipeline.withdrawn} withdrawn` : undefined}>
          {!pipeline ? (
            <SkeletonRows rows={3} label="Loading stages" />
          ) : live === 0 ? (
            <p className="text-[14px] text-dash-muted-strong">No applications yet.</p>
          ) : (
            <>
              <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
                {PIPELINE.filter((status) => pipeline[status] > 0).map((status) => (
                  <span key={status} className={cn("h-full", BAR[APPLICATION_TONE[status]])} style={{ width: `${(pipeline[status] / live) * 100}%` }} />
                ))}
              </div>
              <ul className="mt-4 flex flex-col">
                {PIPELINE.map((status) => (
                  <li key={status} className="flex items-center justify-between gap-3 border-b border-dash-border py-2.5 last:border-b-0">
                    <span className="flex items-center gap-2.5 text-[14px] text-dash-text">
                      <span aria-hidden="true" className={cn("size-2 rounded-full", BAR[APPLICATION_TONE[status]])} />
                      {APPLICATION_STATUS_LABEL[status]}
                    </span>
                    <span className="text-[14px] font-semibold tabular-nums text-dash-text">{pipeline[status]}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>

        <Panel title="Latest applications" flush>
          {!data ? (
            <SkeletonRows rows={4} label="Loading applications" />
          ) : data.recentApplications.length === 0 ? (
            <p className="px-5 py-5 text-[14px] text-dash-muted-strong">New applications appear here as they arrive.</p>
          ) : (
            <ul className="divide-y divide-dash-border">
              {data.recentApplications.map((application) => (
                <li key={application.id}>
                  <Link
                    href={`/dashboard/admin/jobs/${application.jobSlug}/board`}
                    className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-dash-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-champagne-ink"
                  >
                    <Avatar name={application.applicantName ?? application.applicantEmail} size={34} src={application.photoUrl} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold text-dash-text">
                        {application.applicantName ?? application.applicantEmail}
                      </span>
                      <span className="block truncate text-[13px] text-dash-muted-strong">
                        {application.jobTitle} · {application.companyName}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={application.status} />
                      <span className="text-[12px] text-dash-muted">{formatRelative(application.createdAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-6">
        {jobs.isLoading ? (
          <Panel title="Busiest pipelines" flush>
            <SkeletonRows rows={4} label="Loading jobs" />
          </Panel>
        ) : busiest.length === 0 ? (
          <EmptyState
            title="No published jobs"
            description="Publish a job and its pipeline shows here."
            action={
              <Button asChild>
                <Link href="/dashboard/admin/jobs">Manage jobs</Link>
              </Button>
            }
          />
        ) : (
          <Panel
            title="Busiest pipelines"
            description="Published jobs with the most applicants."
            actions={
              <Link href="/dashboard/admin/jobs" className="text-[13px] font-semibold text-champagne-ink underline underline-offset-[3px] hover:text-dash-text">
                All jobs
              </Link>
            }
            flush
          >
            <div className={table.wrap}>
              <table className={table.root} data-stack="narrow" style={{ "--pt-action": "132px" } as React.CSSProperties}>
                <thead>
                  <tr>
                    <th scope="col" className={table.th}>Role</th>
                    <th scope="col" className={table.th}>Location</th>
                    <th scope="col" className={cn(table.th, "text-right")}>Positions</th>
                    <th scope="col" className={cn(table.th, "text-right")}>Applicants</th>
                    <th scope="col" className={table.th}>
                      <span className="sr-only">Pipeline</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {busiest.map((job) => (
                    <tr key={job.id} className={table.row}>
                      <td className={table.td} data-cell="main">
                        <p className="font-semibold">{job.title}</p>
                        <p className="mt-0.5 text-[13px] text-dash-muted-strong">{job.companyName}</p>
                      </td>
                      <td className={cn(table.td, "text-dash-muted-strong")}>{formatLocation(job)}</td>
                      <td className={cn(table.td, "text-right tabular-nums")} data-label="Positions">
                        {job.headcount}
                      </td>
                      <td className={cn(table.td, "text-right font-semibold tabular-nums")} data-label="Applicants">
                        {job.applicationCount}
                      </td>
                      <td className={cn(table.td, "text-right")} data-cell="action">
                        <Button asChild variant="outline" size="1">
                          <Link href={`/dashboard/admin/jobs/${job.slug}/board`}>Open pipeline</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
      </div>
    </Page>
  );
}
