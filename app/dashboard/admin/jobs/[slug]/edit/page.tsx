"use client";

import { AdminGate } from "@/components/admin-gate";
import { JobForm } from "@/components/job-form";
import { Notice, Page, PageHeader, PageHeaderSkeleton, Panel, SkeletonRows } from "@/components/portal";
import { useJobDetail } from "@/lib/hooks/queries";
import { useParams, useRouter } from "next/navigation";
import { Suspense } from "react";

export default function EditJobPage() {
  return (
    <AdminGate fallback={<Loading />}>
      <Suspense fallback={<Loading />}>
        <EditJobContent />
      </Suspense>
    </AdminGate>
  );
}

function Loading() {
  return (
    <Page narrow>
      <PageHeaderSkeleton label="Edit job" title="Edit job" back={{ href: "/dashboard/admin/jobs", label: "Jobs & pipelines" }} />
      <Panel flush>
        <SkeletonRows rows={5} label="Loading job" />
      </Panel>
    </Page>
  );
}

function EditJobContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { data, isLoading } = useJobDetail(params.slug);
  const done = () => router.push("/dashboard/admin/jobs");
  const back = { href: "/dashboard/admin/jobs", label: "Jobs & pipelines" };

  if (isLoading) return <Loading />;
  if (!data?.job) {
    return (
      <Page narrow>
        <PageHeader title="Job not found" back={back} />
        <Notice tone="danger">This job does not exist any more.</Notice>
      </Page>
    );
  }
  return (
    <Page narrow>
      <PageHeader title="Edit job" description={`${data.job.title} · ${data.job.companyName}`} back={back} />
      <Panel>
        <JobForm job={data.job} onDone={done} onCancel={done} />
      </Panel>
    </Page>
  );
}
