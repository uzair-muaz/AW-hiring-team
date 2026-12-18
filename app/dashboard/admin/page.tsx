"use client";

import { useAdminStats } from "@/lib/hooks/queries";
import { Card, Flex, Grid, Heading, Text } from "@radix-ui/themes";

const stats = [
  { key: "publishedJobs", label: "Published jobs" },
  { key: "draftJobs", label: "Draft jobs" },
  { key: "applicationsToday", label: "Applications today" },
  { key: "applicationsWeek", label: "Applications this week" },
] as const;

export default function AdminOverviewPage() {
  const { data, isLoading } = useAdminStats();

  return (
    <Flex direction="column" gap="5">
      <Heading size="6">Admin overview</Heading>
      {isLoading ? <Text color="gray">Loading stats…</Text> : null}
      <Grid columns={{ initial: "1", sm: "2", lg: "4" }} gap="3">
        {stats.map((stat) => (
          <Card key={stat.key}>
            <Flex direction="column" gap="2">
              <Text size="1" color="gray" weight="medium">
                {stat.label}
              </Text>
              <Heading size="7">{data?.[stat.key] ?? "—"}</Heading>
            </Flex>
          </Card>
        ))}
      </Grid>
    </Flex>
  );
}