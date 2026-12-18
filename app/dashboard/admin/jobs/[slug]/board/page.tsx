"use client";

import { APPLICATION_STATUS_LABEL, APPLICATION_STATUS_ORDER } from "@/lib/application-status";
import { apiFetch } from "@/lib/api/fetcher";
import { formatUtcDate } from "@/lib/format";
import type { ApplicationStatus } from "@/lib/types/api";
import { Button, Card, Flex, Heading, Select, Text, TextArea } from "@radix-ui/themes";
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

const columns = APPLICATION_STATUS_ORDER.filter((status) => status !== "withdrawn");

export default function BoardPage() {
  return (
    <Suspense fallback={<Text color="gray">Loading board…</Text>}>
      <Board />
    </Suspense>
  );
}

function Board() {
  const params = useParams<{ slug: string }>();
  const [rows, setRows] = useState<Row[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const jobRes = await apiFetch<{ job: { id: string; title: string } }>(`/api/jobs/${params.slug}`);
      if (cancelled) return;
      setJobId(jobRes.job.id);
      setTitle(jobRes.job.title);
      const apps = await apiFetch<{ applications: Row[] }>(
        `/api/admin/applications?jobId=${jobRes.job.id}`,
      );
      if (!cancelled) setRows(apps.applications);
    }
    load().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [params.slug]);

  async function move(id: string, status: ApplicationStatus) {
    await apiFetch(`/api/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status, note: `Moved to ${APPLICATION_STATUS_LABEL[status]}` }),
    });
    setRows((current) => current.map((row) => (row.id === id ? { ...row, status } : row)));
  }

  async function addNote(id: string) {
    const body = note[id]?.trim();
    if (!body) return;
    await apiFetch(`/api/applications/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ body }),
    });
    setNote((current) => ({ ...current, [id]: "" }));
  }

  return (
    <Flex direction="column" gap="4">
      <Flex justify="between" align="center" wrap="wrap" gap="3">
        <Flex direction="column" gap="1">
          <Button asChild variant="ghost" style={{ alignSelf: "flex-start" }}>
            <Link href="/dashboard/admin/jobs">Back to jobs</Link>
          </Button>
          <Heading size="6">{title || "Pipeline"}</Heading>
        </Flex>
        {jobId ? (
          <Button asChild variant="outline">
            <a href={`/api/admin/applications/export?jobId=${jobId}`}>Export CSV</a>
          </Button>
        ) : null}
      </Flex>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {columns.map((status) => (
          <Flex
            key={status}
            direction="column"
            gap="2"
            p="2"
            style={{ background: "var(--gray-a3)", borderRadius: 12, minHeight: 240 }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              const id = event.dataTransfer.getData("applicationId");
              if (id) move(id, status);
            }}
          >
            <Text size="2" weight="bold">
              {APPLICATION_STATUS_LABEL[status]}
            </Text>
            {rows
              .filter((row) => row.status === status)
              .map((row) => (
                <Card
                  key={row.id}
                  draggable
                  onDragStart={(event) => event.dataTransfer.setData("applicationId", row.id)}
                >
                  <Flex direction="column" gap="2">
                    <Text weight="medium">{row.applicantName ?? row.applicantEmail}</Text>
                    <Text size="1" color="gray">{row.applicantEmail}</Text>
                    <Text size="1" color="gray">Updated {formatUtcDate(row.updatedAt)}</Text>
                    {row.coverNote ? <Text size="1">{row.coverNote}</Text> : null}
                    <Select.Root value={row.status} onValueChange={(value) => move(row.id, value as ApplicationStatus)}>
                      <Select.Trigger aria-label="Move stage" />
                      <Select.Content>
                        {columns.map((column) => (
                          <Select.Item key={column} value={column}>
                            {APPLICATION_STATUS_LABEL[column]}
                          </Select.Item>
                        ))}
                      </Select.Content>
                    </Select.Root>
                    <TextArea
                      rows={2}
                      placeholder="Private note"
                      value={note[row.id] ?? ""}
                      onChange={(event) => setNote((current) => ({ ...current, [row.id]: event.target.value }))}
                    />
                    <Button size="1" variant="soft" onClick={() => addNote(row.id)}>
                      Save note
                    </Button>
                  </Flex>
                </Card>
              ))}
          </Flex>
        ))}
      </div>
    </Flex>
  );
}