"use client";

import { AdminGate } from "@/components/admin-gate";
import { CandidateDrawer } from "@/components/candidate-drawer";
import { PipelineHeader } from "@/components/pipeline-header";
import { INTERVIEW_TONE } from "@/components/interview";
import { APPLICATION_TONE, Avatar, Notice, Page, PageHeader, PageHeaderSkeleton, SkeletonRows } from "@/components/portal";
import { APPLICATION_STATUS_LABEL, APPLICATION_STATUS_ORDER } from "@/lib/application-status";
import { apiFetch } from "@/lib/api/fetcher";
import { cn } from "@/lib/cn";
import { INTERVIEW_RESPONSE_LABEL, interviewTime } from "@/lib/forms/interview";
import { formatAgo } from "@/lib/format";
import { useAdminApplications, useJobDetail, type AdminApplication } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import type { ApplicationStatus } from "@/lib/types/api";
import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";

const columns = APPLICATION_STATUS_ORDER.filter((status) => status !== "withdrawn");

const EDGE: Record<string, string> = {
  neutral: "bg-dash-field",
  info: "bg-dash-info",
  accent: "bg-champagne",
  success: "bg-dash-success",
  danger: "bg-dash-danger",
};

export default function BoardPage() {
  return (
    <AdminGate fallback={<Loading />}>
      <Suspense fallback={<Loading />}>
        <Board />
      </Suspense>
    </AdminGate>
  );
}

function Loading() {
  return (
    <Page>
      <PageHeaderSkeleton label="Pipeline" back={{ href: "/dashboard/admin/jobs", label: "Jobs & pipelines" }} detail buttons={2} />
      <div className="rounded-md border border-dash-border bg-dash-surface">
        <SkeletonRows rows={4} label="Loading pipeline" />
      </div>
    </Page>
  );
}

function Board() {
  const params = useParams<{ slug: string }>();
  const qc = useQueryClient();
  const job = useJobDetail(params.slug);
  const jobId = job.data?.job.id;
  const applications = useAdminApplications(jobId);
  const [openId, setOpenId] = useState<string | null>(null);
  const [over, setOver] = useState<ApplicationStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rows = applications.data?.applications ?? [];
  const selected = rows.find((row) => row.id === openId) ?? null;
  const withdrawn = rows.filter((row) => row.status === "withdrawn");

  /** The message is the line the candidate reads in their history. A drag has none, so it gets a plain one. */
  async function move(id: string, status: ApplicationStatus, message?: string) {
    const row = rows.find((item) => item.id === id);
    if (!row || row.status === status) return;
    await apiFetch(`/api/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status, note: message || `Moved to ${APPLICATION_STATUS_LABEL[status]}` }),
    });
    await qc.invalidateQueries({ queryKey: queryKeys.admin.all });
  }

  async function drop(id: string, status: ApplicationStatus) {
    setError(null);
    try {
      await move(id, status);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not move the application.");
      // The board on screen was out of date (the candidate may have withdrawn); fetch it again.
      await qc.invalidateQueries({ queryKey: queryKeys.admin.all });
    }
  }

  if (job.isLoading) return <Loading />;
  if (!job.data?.job) {
    return (
      <Page narrow>
        <PageHeader title="Job not found" back={{ href: "/dashboard/admin/jobs", label: "Jobs & pipelines" }} />
        <Notice tone="danger">This job does not exist any more.</Notice>
      </Page>
    );
  }

  const info = job.data.job;

  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <PipelineHeader
        job={info}
        view="board"
        applicants={applications.isLoading ? undefined : rows.length - withdrawn.length}
        withdrawn={withdrawn.length}
      />

      {error ? (
        <Notice tone="danger" className="mb-4">
          {error}
        </Notice>
      ) : null}

      <p className="mb-3 text-[13px] text-dash-muted-strong">
        Drag a card to move a person. Open a card to move them with a message, read their answers and add notes.
      </p>

      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:px-0">
        <div className="grid min-w-[1080px] grid-cols-5 gap-3">
          {columns.map((status) => {
            const cards = rows.filter((row) => row.status === status);
            return (
              <section
                key={status}
                aria-label={APPLICATION_STATUS_LABEL[status]}
                onDragOver={(event) => {
                  event.preventDefault();
                  setOver(status);
                }}
                onDragLeave={() => setOver((current) => (current === status ? null : current))}
                onDrop={(event) => {
                  setOver(null);
                  const id = event.dataTransfer.getData("applicationId");
                  if (id) drop(id, status);
                }}
                className={cn(
                  "flex min-h-[320px] flex-col rounded-md border bg-dash-active transition-colors",
                  over === status ? "border-champagne-ink" : "border-transparent",
                )}
              >
                <header className="flex items-center justify-between gap-2 px-3 pb-2 pt-3">
                  <h2 className="flex items-center gap-2 text-[13px] font-semibold text-dash-text">
                    <span aria-hidden="true" className={cn("size-2 rounded-full", EDGE[APPLICATION_TONE[status]])} />
                    {APPLICATION_STATUS_LABEL[status]}
                  </h2>
                  <span className="text-[13px] font-semibold tabular-nums text-dash-muted-strong">{cards.length}</span>
                </header>
                <ul className="flex flex-1 flex-col gap-2 px-2 pb-2">
                  {applications.isLoading ? (
                    <li className="h-20 rounded-[5px] bg-dash-surface/60 motion-safe:animate-[portal-pulse_1.6s_ease-in-out_infinite]" />
                  ) : null}
                  {cards.map((row) => (
                    <li key={row.id}>
                      <CandidateCard row={row} onOpen={() => setOpenId(row.id)} />
                    </li>
                  ))}
                  {!applications.isLoading && cards.length === 0 ? (
                    <li className="px-2 py-3 text-[12.5px] text-dash-muted-strong">No one at this stage.</li>
                  ) : null}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      {withdrawn.length > 0 ? (
        <p className="mt-4 text-[13px] text-dash-muted-strong">
          Withdrawn:{" "}
          {withdrawn.map((row, index) => (
            <span key={row.id}>
              {index > 0 ? ", " : ""}
              <button type="button" onClick={() => setOpenId(row.id)} className="font-semibold text-dash-text underline underline-offset-[3px]">
                {row.applicantName ?? row.applicantEmail}
              </button>
            </span>
          ))}
        </p>
      ) : null}

      <CandidateDrawer application={selected} onClose={() => setOpenId(null)} onMove={move} />
    </div>
  );
}

function CandidateCard({ row, onOpen }: { row: AdminApplication; onOpen: () => void }) {
  const name = row.applicantName ?? row.applicantEmail;
  const from = [row.city, row.country && row.country !== "US" ? row.country : null].filter(Boolean).join(", ");
  return (
    <button
      type="button"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("applicationId", row.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      onClick={onOpen}
      className="flex w-full cursor-grab flex-col gap-2 rounded-[5px] border border-dash-border bg-dash-surface p-3 text-left shadow-[0_1px_0_rgb(16_16_15/0.04)] transition-[border-color,box-shadow] hover:border-dash-field focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-champagne-ink active:cursor-grabbing"
    >
      <span className="flex items-center gap-2.5">
        <Avatar name={name} size={30} src={row.photoUrl} />
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-semibold leading-tight text-dash-text">{name}</span>
          <span className="block truncate text-[12.5px] text-dash-muted-strong">{from || row.applicantEmail}</span>
        </span>
      </span>
      <span className="text-[12.5px] leading-snug text-dash-text">
        {row.yearsExperience == null ? "Experience not given" : row.yearsExperience === 0 ? "No paid experience yet" : `${row.yearsExperience} ${row.yearsExperience === 1 ? "year" : "years"} of experience`}
        {row.languages.length > 0 ? ` · ${row.languages.slice(0, 2).join(", ")}` : ""}
      </span>
      {row.interview ? (
        <span className="flex flex-col gap-0.5 border-l-2 border-champagne pl-2 text-[12.5px] leading-snug">
          <span className="font-semibold tabular-nums text-dash-text">{interviewTime(row.interview.startsAt, "recruiter").short}</span>
          <span className={INTERVIEW_TONE[row.interview.response]}>{INTERVIEW_RESPONSE_LABEL[row.interview.response]}</span>
        </span>
      ) : null}
      <span className="text-[12px] text-dash-muted">Updated {formatAgo(row.updatedAt)}</span>
    </button>
  );
}
