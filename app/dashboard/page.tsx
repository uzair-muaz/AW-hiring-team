"use client";

import { JobCard } from "@/components/job-card";
import { Button, Callout, Flex, Grid, Heading, Text } from "@radix-ui/themes";
import Link from "next/link";
import { matchReasons } from "@/lib/match-reasons";
import { useMe, useRecommendations } from "@/lib/hooks/queries";

export default function DashboardHomePage() {
  const { data: me } = useMe();
  const { data, isLoading, error } = useRecommendations();

  return (
    <Flex direction="column" gap="6">
      <Flex justify="between" align="end" wrap="wrap" gap="4">
        <Flex direction="column" gap="1">
          <Heading size="6">For you</Heading>
          <Text color="gray" size="2">
            Ranked from your profile, views, and search history.
          </Text>
        </Flex>
        <Button asChild>
          <Link href="/dashboard/jobs">Search all jobs</Link>
        </Button>
      </Flex>
      {isLoading ? <Text color="gray">Loading recommendations…</Text> : null}
      {error ? <Callout.Root color="red"><Callout.Text>Could not load recommendations.</Callout.Text></Callout.Root> : null}
      <Grid columns={{ initial: "1", md: "2" }} gap="4">
        {data?.jobs.map((job) => (
          <JobCard key={job.id} job={job} reasons={matchReasons(job, me)} />
        ))}
      </Grid>
      {!isLoading && data?.jobs.length === 0 ? (
        <Text color="gray">No jobs yet. Ask an admin to publish openings.</Text>
      ) : null}
    </Flex>
  );
}