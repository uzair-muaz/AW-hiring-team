"use client";

import { APPLICATION_STATUS_LABEL } from "@/lib/application-status";
import { apiFetch } from "@/lib/api/fetcher";
import type { ApplicationStatus } from "@/lib/types/api";
import { Button, Callout, Card, Flex, Heading, Select, Text } from "@radix-ui/themes";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type Row = {
  id: string;
  status: ApplicationStatus;
  applicantEmail: string;
  applicantName: string | null;
  coverNote: string | null;
  updatedAt: string;
};

export default function JobApplicationsAdminPage() {
  return (
    <Suspense fallback={<Text color="gray">Loading…</Text>}>
      <JobApplicationsAdminContent />
    </Suspense>
  );
}

function JobApplicationsAdminContent() {
  const params = useParams<{ slug: string }>();
  const [rows, setRows] = useState<Row[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const jobRes = await apiFetch<{ job: { id: string; title: string } }>(
          `/api/jobs/${params.slug}`,
        );
        if (cancelled) return;
        setJobId(jobRes.job.id);
        const apps = await apiFetch<{ applications: Row[] }>(
          `/api/admin/applications?jobId=${jobRes.job.id}`,
        );
        if (!cancelled) setRows(apps.applications);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [params.slug]);

  async function updateStatus(id: string, status: ApplicationStatus) {
    await apiFetch(`/api/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status, note: `Moved to ${APPLICATION_STATUS_LABEL[status]}` }),
    });
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status, updatedAt: new Date().toISOString() } : row)),
    );
  }

  return (
    <Flex direction="column" gap="5">
      <Button asChild variant="ghost" style={{ alignSelf: "flex-start" }}>
        <Link href="/dashboard/admin/jobs">Back to jobs</Link>
      </Button>
      <Heading size="6">Applications</Heading>
      {error ? (
        <Callout.Root color="red">
          <Callout.Text>{error}</Callout.Text>
        </Callout.Root>
      ) : null}
      {!jobId && !error ? <Text color="gray">Loading…</Text> : null}
      {rows.map((row) => (
        <Card key={row.id}>
          <Flex direction="column" gap="3">
            <Flex justify="between" align="center" wrap="wrap" gap="3">
              <Flex direction="column">
                <Text weight="medium">{row.applicantName ?? row.applicantEmail}</Text>
                <Text size="1" color="gray">{row.applicantEmail}</Text>
              </Flex>
              <Select.Root value={row.status} onValueChange={(value) => updateStatus(row.id, value as ApplicationStatus)}>
                <Select.Trigger />
                <Select.Content>
                  {Object.entries(APPLICATION_STATUS_LABEL).map(([value, label]) => (
                    <Select.Item key={value} value={value}>
                      {label}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
            </Flex>
            {row.coverNote ? <Text size="2">{row.coverNote}</Text> : null}
            <Button asChild variant="ghost" style={{ alignSelf: "flex-start" }}>
              <Link href={`/dashboard/applications/${row.id}`}>View timeline</Link>
            </Button>
          </Flex>
        </Card>
      ))}
      {jobId && rows.length === 0 ? <Text color="gray">No applications for this job yet.</Text> : null}
    </Flex>
  );
}