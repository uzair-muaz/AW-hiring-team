"use client";

import { AdminGate } from "@/components/admin-gate";
import { ConfirmDrawer } from "@/components/confirm-drawer";
import { JobForm } from "@/components/job-form";
import { EmptyState, JobStatusBadge, Notice, Page, PageHeader, Panel, SkeletonRows, table } from "@/components/portal";
import { SideDrawer } from "@/components/side-drawer";
import { apiFetch } from "@/lib/api/fetcher";
import { cn } from "@/lib/cn";
import { formatAgo, formatDate, formatLocation, formatPay, isPast } from "@/lib/format";
import { useAdminJobs } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import type { AdminJob } from "@/lib/types/api";
import { Button, DropdownMenu, IconButton } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import { Ellipsis, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "closed", label: "Closed" },
] as const;

export default function AdminJobsPage() {
  return (
    <AdminGate>
      <Jobs />
    </AdminGate>
  );
}

function Jobs() {
  const [status, setStatus] = useState<(typeof FILTERS)[number]["value"]>("all");
  const [pendingDelete, setPendingDelete] = useState<AdminJob | null>(null);
  const [editor, setEditor] = useState<"new" | AdminJob | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  // One request for every job; the tabs filter it here so their counts are always in view.
  const { data, isLoading } = useAdminJobs();
  const qc = useQueryClient();

  const all = data?.jobs ?? [];
  const jobs = status === "all" ? all : all.filter((job) => job.status === status);
  const count = (value: string) => (value === "all" ? all.length : all.filter((job) => job.status === value).length);

  async function refresh() {
    await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
    await qc.invalidateQueries({ queryKey: queryKeys.admin.all });
  }

  async function run(action: () => Promise<unknown>) {
    setError(null);
    try {
      await action();
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That did not work. Try again.");
    }
  }

  const changeJobStatus = (slug: string, next: "published" | "closed") =>
    run(() => apiFetch(`/api/jobs/${slug}`, { method: "PATCH", body: JSON.stringify({ status: next }) }));
  const duplicate = (slug: string) => run(() => apiFetch(`/api/jobs/${slug}/duplicate`, { method: "POST" }));

  return (
    <Page>
      <PageHeader
        title="Jobs & pipelines"
        description="Every role you are recruiting for. Open a pipeline to move candidates through the stages."
        actions={
          <Button onClick={() => setEditor("new")}>
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            New job
          </Button>
        }
      />

      <div role="tablist" aria-label="Filter by status" className="mb-4 inline-flex rounded-[5px] border border-dash-border bg-dash-surface p-1">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            role="tab"
            aria-selected={status === filter.value}
            onClick={() => setStatus(filter.value)}
            className={cn(
              "inline-flex min-h-8 items-center gap-2 rounded-[3px] px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-champagne-ink",
              status === filter.value ? "bg-dash-text text-white" : "text-dash-muted-strong hover:bg-dash-bg hover:text-dash-text",
            )}
          >
            {filter.label}
            <span className={cn("tabular-nums", status === filter.value ? "text-white/70" : "text-dash-muted")}>{count(filter.value)}</span>
          </button>
        ))}
      </div>

      {error ? (
        <Notice tone="danger" className="mb-4">
          {error}
        </Notice>
      ) : null}

      {isLoading ? (
        <Panel flush>
          <SkeletonRows rows={6} label="Loading jobs" />
        </Panel>
      ) : jobs.length === 0 ? (
        <EmptyState
          title={status === "all" ? "No jobs yet" : `No ${status} jobs`}
          description={status === "all" ? "Create the first job to start receiving applications." : "Choose another status, or create a new job."}
          action={<Button onClick={() => setEditor("new")}>New job</Button>}
        />
      ) : (
        <Panel flush>
          <div className={table.wrap}>
            <table className={cn(table.root, "min-w-[860px]")} data-stack="wide" style={{ "--pt-action": "132px" } as React.CSSProperties}>
              <thead>
                <tr>
                  <th scope="col" className={table.th}>Role</th>
                  <th scope="col" className={table.th}>Location</th>
                  <th scope="col" className={table.th}>Pay</th>
                  <th scope="col" className={cn(table.th, "text-right")}>Applicants</th>
                  <th scope="col" className={table.th}>Status</th>
                  <th scope="col" className={table.th}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} className={table.row}>
                    <td className={table.td} data-cell="main">
                      <button
                        type="button"
                        onClick={() => setEditor(job)}
                        className="text-left font-semibold text-dash-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-ink"
                      >
                        {job.title}
                      </button>
                      <p className="mt-0.5 text-[13px] text-dash-muted-strong">
                        {job.companyName} · {job.category.split(" & ")[0]}
                      </p>
                    </td>
                    <td className={cn(table.td, "text-dash-muted-strong")}>{formatLocation(job)}</td>
                    <td className={cn(table.td, "whitespace-nowrap tabular-nums")}>{formatPay(job)?.replace(" / ", " /") ?? "—"}</td>
                    <td className={cn(table.td, "text-right")} data-label="Applicants">
                      <span className="font-semibold tabular-nums">{job.applicationCount}</span>
                      <span className="text-dash-muted-strong"> / {job.headcount}</span>
                      <span className="sr-only"> positions</span>
                    </td>
                    <td className={cn(table.td, "whitespace-nowrap")} data-cell="full">
                      <div className="pt-meta">
                        <JobStatusBadge status={job.status ?? "draft"} />
                        <p className="mt-1 text-[12px] text-dash-muted">
                          {job.status === "published" && job.publishedAt ? `Posted ${formatAgo(job.publishedAt)}` : `Edited ${formatAgo(job.updatedAt)}`}
                        </p>
                        {job.status === "published" && job.applicationDeadline ? (
                          isPast(job.applicationDeadline) ? (
                            <p className="mt-0.5 text-[12px] font-semibold text-dash-danger">Closing date passed</p>
                          ) : (
                            <p className="mt-0.5 text-[12px] text-dash-muted">Closes {formatDate(job.applicationDeadline)}</p>
                          )
                        ) : null}
                      </div>
                    </td>
                    <td className={cn(table.td, "whitespace-nowrap text-right")} data-cell="action">
                      <div className="inline-flex items-center gap-2">
                        {job.status === "draft" ? (
                          <Button size="1" onClick={() => changeJobStatus(job.slug, "published")}>
                            Publish
                          </Button>
                        ) : (
                          <Button size="1" variant="outline" asChild>
                            <Link href={`/dashboard/admin/jobs/${job.slug}/board`}>Pipeline</Link>
                          </Button>
                        )}
                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger>
                            <IconButton size="1" variant="ghost" color="gray" aria-label={`More actions for ${job.title}`}>
                              <Ellipsis size={16} aria-hidden="true" />
                            </IconButton>
                          </DropdownMenu.Trigger>
                          <DropdownMenu.Content align="end" style={{ minWidth: 200 }}>
                            <DropdownMenu.Item onSelect={() => setEditor(job)}>Edit job</DropdownMenu.Item>
                            <DropdownMenu.Item asChild>
                              <Link href={`/dashboard/admin/jobs/${job.slug}/board`}>Open pipeline</Link>
                            </DropdownMenu.Item>
                            <DropdownMenu.Item asChild>
                              <Link href={`/dashboard/admin/jobs/${job.slug}/applications`}>Applicants as a list</Link>
                            </DropdownMenu.Item>
                            <DropdownMenu.Item asChild>
                              <Link href={`/dashboard/jobs/${job.slug}`}>View as a candidate</Link>
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item onSelect={() => duplicate(job.slug)}>Duplicate as a draft</DropdownMenu.Item>
                            {job.status === "published" ? (
                              <DropdownMenu.Item onSelect={() => changeJobStatus(job.slug, "closed")}>Close to applications</DropdownMenu.Item>
                            ) : (
                              <DropdownMenu.Item onSelect={() => changeJobStatus(job.slug, "published")}>
                                {job.status === "closed" ? "Reopen and publish" : "Publish"}
                              </DropdownMenu.Item>
                            )}
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item
                              color="red"
                              onSelect={() => {
                                setDeleteError(null);
                                setPendingDelete(job);
                              }}
                            >
                              Delete job
                            </DropdownMenu.Item>
                          </DropdownMenu.Content>
                        </DropdownMenu.Root>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <ConfirmDrawer
        open={pendingDelete !== null}
        title="Delete this job?"
        description="The job, its screening questions and every application to it are removed for good. This cannot be undone. To stop new applications and keep the records, close the job instead."
        confirmLabel="Delete job"
        pending={deleting}
        error={deleteError}
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          setDeleting(true);
          setDeleteError(null);
          try {
            await apiFetch(`/api/jobs/${pendingDelete.slug}`, { method: "DELETE" });
            await refresh();
            setPendingDelete(null);
          } catch (cause) {
            setDeleteError(cause instanceof Error ? cause.message : "Could not delete the job.");
          } finally {
            setDeleting(false);
          }
        }}
      >
        <p className="text-[14px] font-semibold text-dash-text">{pendingDelete?.title}</p>
        <p className="text-[13px] text-dash-muted-strong">
          {pendingDelete?.companyName} · {pendingDelete?.applicationCount ?? 0}{" "}
          {pendingDelete?.applicationCount === 1 ? "application" : "applications"}
        </p>
      </ConfirmDrawer>

      <SideDrawer
        open={editor !== null}
        title={editor === "new" ? "New job" : "Edit job"}
        description={editor === "new" ? "Saved as a draft unless you choose to publish it now." : editor ? `${editor.title} · ${editor.companyName}` : undefined}
        onClose={() => setEditor(null)}
        size="lg"
      >
        {editor === "new" ? (
          <JobForm onDone={() => setEditor(null)} onCancel={() => setEditor(null)} />
        ) : editor ? (
          <JobForm key={editor.id} job={editor} onDone={() => setEditor(null)} onCancel={() => setEditor(null)} />
        ) : null}
      </SideDrawer>
    </Page>
  );
}
