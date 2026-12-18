"use client";

import { ConfirmModal } from "@/components/confirm-modal";
import { JobCard } from "@/components/job-card";
import { useSavedJobs, useToggleSaveMutation } from "@/lib/hooks/queries";
import { Button, Flex, Grid, Heading, Text } from "@radix-ui/themes";
import { useState } from "react";

export default function SavedJobsPage() {
  const { data, isLoading } = useSavedJobs();
  const save = useToggleSaveMutation();
  const [pending, setPending] = useState<{ id: string; title: string } | null>(null);

  return (
    <Flex direction="column" gap="5">
      <Heading size="6">Saved jobs</Heading>
      {isLoading ? <Text color="gray">Loading…</Text> : null}
      <Grid columns={{ initial: "1", md: "2" }} gap="4">
        {data?.jobs.map((job) => (
          <Flex key={job.id} direction="column" gap="2">
            <JobCard job={job} />
            <Button color="red" variant="soft" onClick={() => setPending({ id: job.id, title: job.title })}>
              Delete
            </Button>
          </Flex>
        ))}
      </Grid>
      {!isLoading && data?.jobs.length === 0 ? <Text color="gray">Nothing saved yet.</Text> : null}
      <ConfirmModal
        open={pending !== null}
        title="Delete this saved job?"
        description={pending ? `${pending.title} will leave your saved list.` : ""}
        confirmLabel="Delete"
        pending={save.isPending}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (!pending) return;
          save.mutate(
            { jobId: pending.id, saved: true },
            { onSuccess: () => setPending(null) },
          );
        }}
      />
    </Flex>
  );
}