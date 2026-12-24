"use client";

import { ApplicationStages, ApplicationTimeline } from "@/components/application-timeline";
import { ConfirmDrawer } from "@/components/confirm-drawer";
import { InterviewPanel } from "@/components/interview";
import { Facts, Notice, Page, PageHeader, PageHeaderSkeleton, Panel, SkeletonRows, StatusBadge } from "@/components/portal";
import { apiFetch } from "@/lib/api/fetcher";
import { formatDate, formatRelative } from "@/lib/format";
import { useApplicationDetail, useMe } from "@/lib/hooks/queries";
import { jobReference } from "@/lib/jobs/reference";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

export default function ApplicationDetailPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ApplicationTracker />
    </Suspense>
  );
}

function Loading() {
  const { data: me } = useMe();
  return (
    <Page>
      <PageHeaderSkeleton
        label="Your application"
        back={me?.role === "admin" ? { href: "/dashboard/admin/jobs", label: "Jobs & pipelines" } : { href: "/dashboard/applications", label: "Applications" }}
        detail
        buttons={1}
      />
      <Panel flush>
        <SkeletonRows rows={3} label="Loading application" />
      </Panel>
    </Page>
  );
}

function ApplicationTracker() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const { data: me } = useMe();
  const { data, isLoading, refetch } = useApplicationDetail(params.id);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);
  const qc = useQueryClient();

  async function withdraw() {
    if (!data) return;
    await apiFetch(`/api/applications/${data.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "withdrawn" }),
    });
    await qc.invalidateQueries({ queryKey: queryKeys.applications.all });
    await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
    refetch();
  }

  if (isLoading) return <Loading />;
  if (!data) {
    return (
      <Page narrow>
        <PageHeader title="Application not found" back={{ href: "/dashboard/applications", label: "Applications" }} />
        <Notice tone="danger">We could not find this application.</Notice>
      </Page>
    );
  }

  const isAdmin = me?.role === "admin";
  const canWithdraw = !isAdmin && ["submitted", "under_review", "interview", "offered"].includes(data.status);
  const closed = data.status === "rejected" || data.status === "withdrawn";

  return (
    <Page>
      <PageHeader
        title={data.job.title}
        description={[data.job.companyName, data.job.city].filter(Boolean).join(" · ")}
        back={
          isAdmin
            ? { href: `/dashboard/admin/jobs/${data.job.slug}/board`, label: "Back to the pipeline" }
            : { href: "/dashboard/applications", label: "Applications" }
        }
        actions={
          <Button asChild variant="outline">
            <Link href={`/dashboard/jobs/${data.job.slug}`}>View the role</Link>
          </Button>
        }
      >
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <StatusBadge status={data.status} />
          <span className="text-[13px] text-dash-muted-strong">Applied {formatDate(data.createdAt)}</span>
        </div>
      </PageHeader>

      {search.get("submitted") === "1" ? (
        <Notice tone="success" className="mb-6">
          Your application has been sent. This page shows each step as the recruitment team moves it forward, and you will get a message in
          your inbox when the status changes.
        </Notice>
      ) : null}

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          {data.interview ? <InterviewPanel applicationId={data.id} interview={data.interview} canReply={!isAdmin} /> : null}
          <Panel title="Progress">
            {closed ? (
              <Notice tone={data.status === "rejected" ? "danger" : "info"}>
                {data.status === "rejected"
                  ? "You were not selected for this role. The reason, when the recruiter gave one, is in the history below. Other roles stay open to you."
                  : "You withdrew this application. You can apply again from the role's page while it is open."}
              </Notice>
            ) : (
              <>
                <ApplicationStages status={data.status} />
                {data.status === "offered" ? (
                  <p className="mt-4 text-[13px] leading-relaxed text-dash-muted-strong">
                    An offer is the employer&apos;s decision to hire you. The recruitment team will contact you about the terms and the steps
                    that follow.
                  </p>
                ) : null}
              </>
            )}
          </Panel>
          <Panel title="History" description="Newest first. This page checks for updates about once a minute.">
            <ApplicationTimeline events={data.timeline} />
          </Panel>
        </div>

        <aside className="flex flex-col gap-6">
          <Panel title="Summary">
            <Facts
              items={[
                { label: "Status", value: <StatusBadge status={data.status} /> },
                { label: "Applied", value: formatDate(data.createdAt) },
                { label: "Last update", value: formatRelative(data.updatedAt) },
                { label: "Job reference", value: jobReference(data.job.id) },
              ]}
            />
          </Panel>
          {data.coverNote ? (
            <Panel title={isAdmin ? "Note from the candidate" : "Your note"}>
              <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-dash-text">{data.coverNote}</p>
            </Panel>
          ) : null}
          {canWithdraw ? (
            <div>
              <Button color="red" variant="outline" onClick={() => setConfirmWithdraw(true)}>
                Withdraw application
              </Button>
              <p className="mt-2 text-[12.5px] leading-relaxed text-dash-muted-strong">
                {data.status === "offered" ? "Withdraw if you have decided not to take this offer." : "Withdraw if you are no longer available for this role."}
              </p>
            </div>
          ) : null}
        </aside>
      </div>

      <ConfirmDrawer
        open={confirmWithdraw}
        title="Withdraw this application?"
        description="The recruitment team will see it as withdrawn and will stop putting you forward for this role. You can apply again later while the role is open."
        confirmLabel="Withdraw"
        pending={withdrawing}
        error={withdrawError}
        onCancel={() => setConfirmWithdraw(false)}
        onConfirm={async () => {
          setWithdrawing(true);
          setWithdrawError(null);
          try {
            await withdraw();
            setConfirmWithdraw(false);
          } catch (cause) {
            setWithdrawError(cause instanceof Error ? cause.message : "Could not withdraw the application.");
          } finally {
            setWithdrawing(false);
          }
        }}
      >
        <p className="text-[14px] font-semibold text-dash-text">{data.job.title}</p>
        <p className="text-[13px] text-dash-muted-strong">{data.job.companyName}</p>
      </ConfirmDrawer>
    </Page>
  );
}
