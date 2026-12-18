"use client";

import { ApplicationTimeline } from "@/components/application-timeline";
import { ConfirmModal } from "@/components/confirm-modal";
import { APPLICATION_STATUS_LABEL } from "@/lib/application-status";
import { apiFetch } from "@/lib/api/fetcher";
import { useApplicationDetail } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import { Badge, Button, Callout, Flex, Heading, Text } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

export default function ApplicationDetailPage() {
  return (
    <Suspense fallback={<Text color="gray">Loading tracker…</Text>}>
      <ApplicationTracker />
    </Suspense>
  );
}

function ApplicationTracker() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const { data, isLoading, refetch } = useApplicationDetail(params.id);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const qc = useQueryClient();

  async function withdraw() {
    if (!data) return;
    await apiFetch(`/api/applications/${data.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "withdrawn" }),
    });
    await qc.invalidateQueries({ queryKey: queryKeys.applications.detail(data.id) });
    refetch();
  }

  if (isLoading) return <Text color="gray">Loading tracker…</Text>;
  if (!data) return <Callout.Root color="red"><Callout.Text>Application not found.</Callout.Text></Callout.Root>;

  const canWithdraw = !["withdrawn", "rejected", "offered"].includes(data.status);

  return (
    <Flex direction="column" gap="5" style={{ maxWidth: 720 }}>
      <Button asChild variant="ghost" style={{ alignSelf: "flex-start" }}>
        <Link href="/dashboard/applications">All applications</Link>
      </Button>
      {search.get("submitted") === "1" ? (
        <Callout.Root color="green">
          <Callout.Text>
            Application submitted. Recruiters move the status forward on this page.
          </Callout.Text>
        </Callout.Root>
      ) : null}
      <Flex direction="column" gap="2">
        <Text size="2" color="gray">Application tracker</Text>
        <Heading size="6">{data.job.title}</Heading>
        <Text color="gray">{data.job.companyName}</Text>
        <Badge size="2" color="indigo">{APPLICATION_STATUS_LABEL[data.status]}</Badge>
        <Button asChild variant="ghost" style={{ alignSelf: "flex-start" }}>
          <Link href={`/dashboard/jobs/${data.job.slug}`}>View job posting</Link>
        </Button>
      </Flex>
      {data.coverNote ? (
        <Flex direction="column" gap="1">
          <Heading size="3">Your note</Heading>
          <Text style={{ whiteSpace: "pre-wrap" }}>{data.coverNote}</Text>
        </Flex>
      ) : null}
      <Flex direction="column" gap="3">
        <Heading size="3">Status timeline</Heading>
        <ApplicationTimeline events={data.timeline} />
        <Text size="1" color="gray">This page refreshes about once a minute.</Text>
      </Flex>
      {canWithdraw ? (
        <Button color="red" variant="soft" style={{ alignSelf: "flex-start" }} onClick={() => setConfirmWithdraw(true)}>
          Withdraw application
        </Button>
      ) : null}
      <ConfirmModal
        open={confirmWithdraw}
        title="Withdraw this application?"
        description="Recruiters will see the application as withdrawn. You can apply again later."
        confirmLabel="Withdraw"
        pending={withdrawing}
        onCancel={() => setConfirmWithdraw(false)}
        onConfirm={async () => {
          setWithdrawing(true);
          try {
            await withdraw();
            setConfirmWithdraw(false);
          } finally {
            setWithdrawing(false);
          }
        }}
      />
    </Flex>
  );
}