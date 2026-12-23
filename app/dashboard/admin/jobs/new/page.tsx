"use client";

import { AdminGate } from "@/components/admin-gate";
import { JobForm } from "@/components/job-form";
import { Page, PageHeader, Panel, SkeletonRows } from "@/components/portal";
import { useRouter } from "next/navigation";

export default function NewJobPage() {
  const router = useRouter();
  const done = () => router.push("/dashboard/admin/jobs");
  const header = (
    <PageHeader
      title="New job"
      description="Saved as a draft unless you choose to publish it now."
      back={{ href: "/dashboard/admin/jobs", label: "Jobs & pipelines" }}
    />
  );
  return (
    <AdminGate
      fallback={
        <Page narrow>
          {header}
          <Panel flush>
            <SkeletonRows rows={5} label="Checking access" />
          </Panel>
        </Page>
      }
    >
      <Page narrow>
        {header}
        <Panel>
          <JobForm onDone={done} onCancel={done} />
        </Panel>
      </Page>
    </AdminGate>
  );
}
