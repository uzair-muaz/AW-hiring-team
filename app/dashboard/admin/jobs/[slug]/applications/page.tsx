"use client";

import { AdminGate } from "@/components/admin-gate";
import { CandidateDrawer } from "@/components/candidate-drawer";
import { Avatar, EmptyState, Notice, Page, PageHeader, Panel, SkeletonRows, table } from "@/components/portal";
import { APPLICATION_STATUS_LABEL } from "@/lib/application-status";
import { apiFetch } from "@/lib/api/fetcher";
import { cn } from "@/lib/cn";
import { formatAgo, formatDate, formatLocation } from "@/lib/format";
import { useAdminApplications, useJobDetail } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import type { ApplicationStatus } from "@/lib/types/api";
import { Button, Select } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";

export default function JobApplicationsAdminPage() {
  return (
    <AdminGate>
      <Suspense fallback={null}>
        <JobApplicationsAdminContent />
      </Suspense>
    </AdminGate>
  );
}

function JobApplicationsAdminContent() {
  const params = useParams<{ slug: string }>();
  const qc = useQueryClient();
  const job = useJobDetail(params.slug);
  const applications = useAdminApplications(job.data?.job.id);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rows = applications.data?.applications ?? [];
  const selected = rows.find((row) => row.id === openId) ?? null;

  async function updateStatus(id: string, status: ApplicationStatus) {
    await apiFetch(`/api/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status, note: `Moved to ${APPLICATION_STATUS_LABEL[status]}` }),
    });
    await qc.invalidateQueries({ queryKey: queryKeys.admin.all });
  }

  if (!job.isLoading && !job.data?.job) {
    return (
      <Page narrow>
        <PageHeader title="Job not found" back={{ href: "/dashboard/admin/jobs", label: "Jobs & pipelines" }} />
        <Notice tone="danger">{job.error?.message ?? "This job does not exist any more."}</Notice>
      </Page>
    );
  }

  const info = job.data?.job;

  return (
    <Page>
      <PageHeader
        title={info ? `Applicants: ${info.title}` : "Applicants"}
        description={info ? `${info.companyName} · ${formatLocation(info)}` : undefined}
        back={{ href: "/dashboard/admin/jobs", label: "Jobs & pipelines" }}
        actions={
          info ? (
            <Button asChild variant="outline">
              <Link href={`/dashboard/admin/jobs/${info.slug}/board`}>View as a board</Link>
            </Button>
          ) : null
        }
      />
      {error ? (
        <Notice tone="danger" className="mb-4">
          {error}
        </Notice>
      ) : null}
      {job.isLoading || applications.isLoading ? (
        <Panel flush>
          <SkeletonRows rows={4} label="Loading applicants" />
        </Panel>
      ) : rows.length === 0 ? (
        <EmptyState title="No applicants yet" description="Applications to this job appear here as candidates apply." />
      ) : (
        <Panel flush>
          <div className={table.wrap}>
            <table className={cn(table.root, "min-w-[760px]")}>
              <thead>
                <tr>
                  <th scope="col" className={table.th}>Candidate</th>
                  <th scope="col" className={table.th}>From</th>
                  <th scope="col" className={table.th}>Applied</th>
                  <th scope="col" className={table.th}>Stage</th>
                  <th scope="col" className={table.th}>
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const name = row.applicantName ?? row.applicantEmail;
                  return (
                    <tr key={row.id} className={table.row}>
                      <td className={table.td}>
                        <div className="flex items-center gap-3">
                          <Avatar name={name} size={34} />
                          <div className="min-w-0">
                            <p className="font-semibold">{name}</p>
                            <p className="text-[13px] text-dash-muted-strong">{row.phone ?? row.applicantEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className={cn(table.td, "text-dash-muted-strong")}>
                        {[row.city, row.country && row.country !== "US" ? row.country : null].filter(Boolean).join(", ") || "—"}
                      </td>
                      <td className={cn(table.td, "whitespace-nowrap text-dash-muted-strong")}>
                        {formatDate(row.createdAt)}
                        <span className="block text-[12px] text-dash-muted">Updated {formatAgo(row.updatedAt)}</span>
                      </td>
                      <td className={cn(table.td, "w-[190px]")}>
                        <Select.Root
                          value={row.status}
                          onValueChange={async (value) => {
                            setError(null);
                            try {
                              await updateStatus(row.id, value as ApplicationStatus);
                            } catch (cause) {
                              setError(cause instanceof Error ? cause.message : "Could not change the stage.");
                            }
                          }}
                        >
                          <Select.Trigger aria-label={`Stage for ${name}`} />
                          <Select.Content>
                            {Object.entries(APPLICATION_STATUS_LABEL).map(([value, label]) => (
                              <Select.Item key={value} value={value}>
                                {label}
                              </Select.Item>
                            ))}
                          </Select.Content>
                        </Select.Root>
                      </td>
                      <td className={cn(table.td, "text-right")}>
                        <Button size="1" variant="outline" onClick={() => setOpenId(row.id)}>
                          Details
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      <CandidateDrawer application={selected} onClose={() => setOpenId(null)} onMove={updateStatus} />
    </Page>
  );
}
