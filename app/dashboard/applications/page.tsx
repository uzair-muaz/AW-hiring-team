"use client";

import { APPLICATION_STATUS_LABEL } from "@/lib/application-status";
import { formatUtcDate } from "@/lib/format";
import { useMyApplications } from "@/lib/hooks/queries";
import { Badge, Flex, Heading, Table, Text } from "@radix-ui/themes";
import Link from "next/link";

export default function ApplicationsPage() {
  const { data, isLoading } = useMyApplications();

  return (
    <Flex direction="column" gap="5">
      <Flex direction="column" gap="1">
        <Heading size="6">My applications</Heading>
        <Text size="2" color="gray">
          Open a row to see the status timeline recruiters update.
        </Text>
      </Flex>
      {isLoading ? <Text color="gray">Loading…</Text> : null}
      <div style={{ overflowX: "auto" }}>
      <Table.Root variant="surface">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell>Role</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Company</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Status</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Updated</Table.ColumnHeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {data?.applications.map((app) => (
            <Table.Row key={app.id}>
              <Table.Cell>
                <Link href={`/dashboard/applications/${app.id}`}>{app.job.title}</Link>
              </Table.Cell>
              <Table.Cell>{app.job.companyName}</Table.Cell>
              <Table.Cell>
                <Badge variant="soft">{APPLICATION_STATUS_LABEL[app.status]}</Badge>
              </Table.Cell>
              <Table.Cell>{formatUtcDate(app.updatedAt)}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
      </div>
      {!isLoading && data?.applications.length === 0 ? (
        <Text color="gray">
          No applications yet. Browse <Link href="/dashboard/jobs">jobs</Link>.
        </Text>
      ) : null}
    </Flex>
  );
}