"use client";

import { EmptyState, Page, PageHeader, Panel, SkeletonRows, StatusBadge, table } from "@/components/portal";
import { interviewTime } from "@/lib/forms/interview";
import { formatDate, formatRelative } from "@/lib/format";
import { useMyApplications } from "@/lib/hooks/queries";
import { Button } from "@radix-ui/themes";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export default function ApplicationsPage() {
  const { data, isLoading } = useMyApplications();
  const applications = data?.applications ?? [];

  return (
    <Page>
      <PageHeader
        title="Applications"
        description="Each role you have applied for and where it stands. Open one to see every step and the recruiter's notes to you."
      />
      {isLoading ? (
        <Panel flush>
          <SkeletonRows rows={4} label="Loading applications" />
        </Panel>
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          description="When you apply for a role, it appears here with its status."
          action={
            <Button asChild>
              <Link href="/dashboard/jobs">Find jobs</Link>
            </Button>
          }
        />
      ) : (
        <Panel flush>
          <div className={table.wrap}>
            <table className={table.root} data-stack="narrow" style={{ "--pt-action": "46px" } as React.CSSProperties}>
              <thead>
                <tr>
                  <th scope="col" className={table.th}>Role</th>
                  <th scope="col" className={table.th}>Status</th>
                  <th scope="col" className={table.th}>Applied</th>
                  <th scope="col" className={table.th}>Last update</th>
                  <th scope="col" className={table.th}>
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {applications.map((application) => (
                  <tr key={application.id} className={table.row}>
                    <td className={table.td} data-cell="main">
                      <Link
                        href={`/dashboard/applications/${application.id}`}
                        className="pt-open font-semibold text-dash-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-ink"
                      >
                        {application.job.title}
                      </Link>
                      <p className="mt-0.5 text-[13px] text-dash-muted-strong">
                        {[application.job.companyName, application.job.city].filter(Boolean).join(" · ")}
                      </p>
                    </td>
                    <td className={table.td}>
                      <StatusBadge status={application.status} />
                      {application.interview ? (
                        <span className="mt-1 block text-[12.5px] tabular-nums text-dash-muted-strong">{interviewTime(application.interview.startsAt, "candidate").short}</span>
                      ) : null}
                    </td>
                    <td className={`${table.td} whitespace-nowrap text-dash-muted-strong`} data-label="Applied">
                      {formatDate(application.createdAt)}
                    </td>
                    <td className={`${table.td} whitespace-nowrap text-dash-muted-strong`} data-label="Last update">
                      {formatRelative(application.updatedAt)}
                    </td>
                    <td className={`${table.td} w-10 text-right`} data-cell="action">
                      <Link
                        href={`/dashboard/applications/${application.id}`}
                        aria-label={`Open ${application.job.title}`}
                        className="inline-flex size-8 items-center justify-center rounded-[4px] text-dash-muted-strong hover:bg-dash-bg hover:text-dash-text"
                      >
                        <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </Page>
  );
}
