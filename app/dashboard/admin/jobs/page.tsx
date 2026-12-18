"use client";

import { ConfirmModal } from "@/components/confirm-modal";
import { apiFetch } from "@/lib/api/fetcher";
import { useAdminJobs } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import { Badge, Button, Flex, Heading, Select, Table, Text } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

export default function AdminJobsPage() {
  const [status, setStatus] = useState("all");
  const [pendingDelete, setPendingDelete] = useState<{ slug: string; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { data, isLoading } = useAdminJobs(status === "all" ? undefined : status);
  const qc = useQueryClient();

  async function changeJobStatus(slug: string, next: "published" | "closed") {
    await apiFetch(`/api/jobs/${slug}`, {
      method: "PATCH",
      body: JSON.stringify({ status: next }),
    });
    await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
  }

  return (
    <Flex direction="column" gap="5">
      <Flex justify="between" align="center" wrap="wrap" gap="3">
        <Heading size="6">Manage jobs</Heading>
        <Button asChild>
          <Link href="/dashboard/admin/jobs/new">New job</Link>
        </Button>
      </Flex>
      <Select.Root value={status} onValueChange={setStatus}>
        <Select.Trigger style={{ width: 200 }} />
        <Select.Content>
          <Select.Item value="all">All statuses</Select.Item>
          <Select.Item value="draft">Draft</Select.Item>
          <Select.Item value="published">Published</Select.Item>
          <Select.Item value="closed">Closed</Select.Item>
        </Select.Content>
      </Select.Root>
      {isLoading ? <Text color="gray">Loading…</Text> : null}
      <div style={{ overflowX: "auto" }}>
      <Table.Root variant="surface">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell>Title</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Status</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Actions</Table.ColumnHeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {data?.jobs.map((job) => (
            <Table.Row key={job.id}>
              <Table.Cell>
                <Flex direction="column">
                  <Text weight="medium">{job.title}</Text>
                  <Text size="1" color="gray">{job.companyName}</Text>
                </Flex>
              </Table.Cell>
              <Table.Cell>
                <Badge variant="soft">{job.status}</Badge>
              </Table.Cell>
              <Table.Cell>
                <Flex gap="2" wrap="wrap">
                  {job.status === "draft" ? (
                    <Button size="1" onClick={() => changeJobStatus(job.slug, "published")}>
                      Publish
                    </Button>
                  ) : null}
                  {job.status === "published" ? (
                    <Button size="1" variant="soft" color="gray" onClick={() => changeJobStatus(job.slug, "closed")}>
                      Close
                    </Button>
                  ) : null}
                  <Button size="1" variant="outline" asChild>
                    <Link href={`/dashboard/jobs/${job.slug}`}>Preview</Link>
                  </Button>
                  <Button size="1" variant="outline" asChild>
                    <Link href={`/dashboard/admin/jobs/${job.slug}/board`}>Board</Link>
                  </Button>
                  <Button
                    size="1"
                    variant="outline"
                    onClick={async () => {
                      await apiFetch(`/api/jobs/${job.slug}/duplicate`, { method: "POST" });
                      await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
                    }}
                  >
                    Duplicate
                  </Button>
                  <Button size="1" variant="outline" asChild>
                    <Link href={`/dashboard/admin/jobs/${job.slug}/edit`}>Edit</Link>
                  </Button>
                  <Button size="1" variant="outline" asChild>
                    <Link href={`/dashboard/admin/jobs/${job.slug}/applications`}>Applications</Link>
                  </Button>
                  <Button size="1" color="red" variant="soft" onClick={() => setPendingDelete({ slug: job.slug, title: job.title })}>
                    Delete
                  </Button>
                </Flex>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
      </div>
      <ConfirmModal
        open={pendingDelete !== null}
        title="Delete this job?"
        description={
          pendingDelete
            ? `${pendingDelete.title} and its applications will be removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete job"
        pending={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          setDeleting(true);
          try {
            await apiFetch(`/api/jobs/${pendingDelete.slug}`, { method: "DELETE" });
            await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
            setPendingDelete(null);
          } finally {
            setDeleting(false);
          }
        }}
      />
    </Flex>
  );
}