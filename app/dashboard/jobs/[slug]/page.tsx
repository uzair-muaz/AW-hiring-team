"use client";

import { ConfirmModal } from "@/components/confirm-modal";
import { FormField } from "@/components/form-field";
import { JobCard } from "@/components/job-card";
import { applySchema } from "@/lib/forms/schemas";
import { apiFetch } from "@/lib/api/fetcher";
import { formatUtcDate } from "@/lib/format";
import { matchReasons } from "@/lib/match-reasons";
import { queryKeys } from "@/lib/query-keys";
import { useApplyMutation, useJobDetail, useMe, useToggleSaveMutation } from "@/lib/hooks/queries";
import { zodResolver } from "@hookform/resolvers/zod";
import { Badge, Button, Callout, Flex, Grid, Heading, Text, TextArea, TextField } from "@radix-ui/themes";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

export default function JobDetailPage() {
  return (
    <Suspense fallback={<Text color="gray">Loading job…</Text>}>
      <JobDetailContent />
    </Suspense>
  );
}

function JobDetailContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { data: me } = useMe();
  const { data, isLoading } = useJobDetail(params.slug);
  const questions = useQuery({
    queryKey: queryKeys.jobs.questions(params.slug),
    queryFn: () =>
      apiFetch<{ questions: Array<{ id: string; prompt: string; required: boolean }> }>(
        `/api/jobs/${params.slug}/questions`,
      ),
    enabled: !!params.slug,
  });
  const similar = useQuery({
    queryKey: queryKeys.jobs.similar(params.slug),
    queryFn: () => apiFetch<{ jobs: import("@/lib/types/api").JobListItem[] }>(`/api/jobs/${params.slug}/similar`),
    enabled: !!params.slug,
  });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const apply = useApplyMutation();
  const save = useToggleSaveMutation();
  const [confirmUnsave, setConfirmUnsave] = useState(false);
  const form = useForm<z.infer<typeof applySchema>>({
    resolver: zodResolver(applySchema),
    defaultValues: { coverNote: "" },
  });
  const job = data?.job;

  if (isLoading) return <Text color="gray">Loading job…</Text>;
  if (!job) return <Callout.Root color="red"><Callout.Text>Job not found.</Callout.Text></Callout.Root>;

  return (
    <Flex direction="column" gap="5" style={{ maxWidth: 760 }}>
      <Button asChild variant="ghost" style={{ alignSelf: "flex-start" }}>
        <Link href="/dashboard/jobs">Back to search</Link>
      </Button>
      <Flex direction="column" gap="2">
        <Heading size="7">{job.title}</Heading>
        <Text color="gray">
          {job.companyName} · {job.category}
        </Text>
        <Flex gap="2" wrap="wrap">
          <Badge>{job.workMode}</Badge>
          <Badge color="gray">{job.employmentType.replaceAll("_", " ")}</Badge>
          {job.applied ? <Badge color="green">Applied</Badge> : null}
        </Flex>
      </Flex>
      <Flex direction="column" gap="2">
        <Heading size="4">About</Heading>
        <Text style={{ whiteSpace: "pre-wrap" }}>{job.description}</Text>
        <Heading size="4" mt="3">Requirements</Heading>
        <Text style={{ whiteSpace: "pre-wrap" }}>{job.requirements}</Text>
      </Flex>
      {!job.applied ? (
        <form
          onSubmit={form.handleSubmit(async (values) => {
            const res = await apply.mutateAsync({
              jobId: job.id,
              coverNote: values.coverNote || undefined,
              answers: (questions.data?.questions ?? []).map((question) => ({
                questionId: question.id,
                answer: answers[question.id] ?? "",
              })),
            });
            router.push(`/dashboard/applications/${res.applicationId}?submitted=1`);
          })}
        >
          <Flex direction="column" gap="3">
            <Heading size="4">Apply</Heading>
            {job.applicationDeadline ? (
              <Callout.Root>
                <Callout.Text>Apply by {formatUtcDate(job.applicationDeadline)}.</Callout.Text>
              </Callout.Root>
            ) : null}
            {(questions.data?.questions ?? []).map((question) => (
              <FormField key={question.id} label={question.required ? `${question.prompt} *` : question.prompt}>
                <TextField.Root
                  value={answers[question.id] ?? ""}
                  onChange={(event) =>
                    setAnswers((current) => ({ ...current, [question.id]: event.target.value }))
                  }
                />
              </FormField>
            ))}
            {matchReasons(job, me).length > 0 ? (
              <Text size="2" color="indigo">{matchReasons(job, me).join(" · ")}</Text>
            ) : null}
            <FormField label="Note for the recruiter" error={form.formState.errors.coverNote?.message}>
              <TextArea placeholder="Optional" rows={5} {...form.register("coverNote")} />
            </FormField>
            {apply.error ? (
              <Callout.Root color="red">
                <Callout.Text>{apply.error.message}</Callout.Text>
              </Callout.Root>
            ) : null}
            <Button type="submit" disabled={apply.isPending}>
              {apply.isPending ? "Submitting…" : "Submit application"}
            </Button>
            <Text size="1" color="gray">
              You will land on the application tracker after you submit.
            </Text>
          </Flex>
        </form>
      ) : (
        <Button asChild variant="soft">
          <Link href={job.applicationId ? `/dashboard/applications/${job.applicationId}` : "/dashboard/applications"}>
            Track this application
          </Link>
        </Button>
      )}
      {job.saved ? (
        <Button variant="outline" color="red" onClick={() => setConfirmUnsave(true)} style={{ alignSelf: "flex-start" }}>
          Remove from saved
        </Button>
      ) : (
        <Button variant="outline" onClick={() => save.mutate({ jobId: job.id, saved: false })} style={{ alignSelf: "flex-start" }}>
          Save job
        </Button>
      )}
      {similar.data && similar.data.jobs.length > 0 ? (
        <Flex direction="column" gap="3">
          <Heading size="4">Similar jobs</Heading>
          <Grid columns={{ initial: "1", sm: "2" }} gap="3">
            {similar.data.jobs.map((item) => (
              <JobCard key={item.id} job={item} />
            ))}
          </Grid>
        </Flex>
      ) : null}
      <ConfirmModal
        open={confirmUnsave}
        title="Remove this saved job?"
        description={`${job.title} will leave your saved list. You can save it again later.`}
        confirmLabel="Remove"
        pending={save.isPending}
        onCancel={() => setConfirmUnsave(false)}
        onConfirm={() => {
          save.mutate(
            { jobId: job.id, saved: true },
            { onSuccess: () => setConfirmUnsave(false) },
          );
        }}
      />
    </Flex>
  );
}