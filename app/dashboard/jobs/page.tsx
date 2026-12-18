"use client";

import { FormField } from "@/components/form-field";
import { JobCard } from "@/components/job-card";
import { apiFetch } from "@/lib/api/fetcher";
import { jobSearchSchema, JOB_CATEGORIES } from "@/lib/forms/schemas";
import { matchReasons } from "@/lib/match-reasons";
import { useJobSearch, useMe } from "@/lib/hooks/queries";
import type { JobSearchParams } from "@/lib/types/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Callout, Checkbox, Flex, Grid, Heading, Select, Text, TextField } from "@radix-ui/themes";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

type SearchValues = z.infer<typeof jobSearchSchema>;

export default function JobsSearchPage() {
  const { data: me } = useMe();
  const [submitted, setSubmitted] = useState<JobSearchParams>({ q: "", offset: 0, limit: 12 });
  const [savedSearch, setSavedSearch] = useState<string | null>(null);
  const form = useForm<SearchValues>({
    resolver: zodResolver(jobSearchSchema),
    defaultValues: { q: "", category: "any", workMode: "any", remoteOnly: false },
  });

  const params = useMemo<JobSearchParams>(
    () => ({
      ...submitted,
      lat: me?.profile?.lat ?? undefined,
      lng: me?.profile?.lng ?? undefined,
      radiusKm: 75,
    }),
    [submitted, me?.profile?.lat, me?.profile?.lng],
  );

  const { data, isLoading, isFetching } = useJobSearch(params, true);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (!sp.toString()) return;
    const next = {
      q: sp.get("q") ?? "",
      category: sp.get("category") ?? "any",
      workMode: (sp.get("workMode") as SearchValues["workMode"]) || "any",
      remoteOnly: sp.get("remoteOnly") === "true",
    };
    form.reset(next);
    setSubmitted({
      q: next.q,
      category: next.category === "any" ? undefined : next.category,
      workMode: next.workMode === "any" ? undefined : next.workMode,
      remoteOnly: next.remoteOnly,
      offset: 0,
      limit: 12,
    });
  }, [form]);

  return (
    <Flex direction="column" gap="5">
      <Flex direction="column" gap="1">
        <Heading size="6">Search jobs</Heading>
        <Text size="2" color="gray">
          Ranking runs in Go using text match, preferences, location, and history.
        </Text>
      </Flex>
      <form
        onSubmit={form.handleSubmit((values) =>
          setSubmitted({
            q: values.q,
            category: values.category === "any" ? undefined : values.category,
            workMode: values.workMode === "any" ? undefined : values.workMode,
            remoteOnly: values.remoteOnly,
            offset: 0,
            limit: 12,
          }),
        )}
      >
        <Flex direction="column" gap="3" p="4" style={{ border: "1px solid var(--gray-a5)", borderRadius: "var(--radius-3)" }}>
          <Grid columns={{ initial: "1", md: "2" }} gap="3">
            <FormField label="Keywords" error={form.formState.errors.q?.message}>
              <TextField.Root placeholder="Role, skill, or company" {...form.register("q")} />
            </FormField>
            <FormField label="Category">
              <Controller
                control={form.control}
                name="category"
                render={({ field }) => (
                  <Select.Root value={field.value} onValueChange={field.onChange}>
                    <Select.Trigger />
                    <Select.Content>
                      <Select.Item value="any">Any category</Select.Item>
                      {JOB_CATEGORIES.map((category) => (
                        <Select.Item key={category} value={category}>
                          {category}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Root>
                )}
              />
            </FormField>
            <FormField label="Work mode">
              <Controller
                control={form.control}
                name="workMode"
                render={({ field }) => (
                  <Select.Root value={field.value} onValueChange={field.onChange}>
                    <Select.Trigger />
                    <Select.Content>
                      <Select.Item value="any">Any work mode</Select.Item>
                      <Select.Item value="remote">Remote</Select.Item>
                      <Select.Item value="hybrid">Hybrid</Select.Item>
                      <Select.Item value="onsite">Onsite</Select.Item>
                    </Select.Content>
                  </Select.Root>
                )}
              />
            </FormField>
            <Flex align="center" gap="2" pt="5">
              <Controller
                control={form.control}
                name="remoteOnly"
                render={({ field }) => (
                  <Text as="label" size="2">
                    <Flex align="center" gap="2">
                      <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
                      Remote only
                    </Flex>
                  </Text>
                )}
              />
            </Flex>
          </Grid>
          <Flex gap="3" wrap="wrap">
            <Button type="submit">Search</Button>
            <Button
              type="button"
              variant="soft"
              onClick={async () => {
                const values = form.getValues();
                const name = values.q || values.category || "Saved search";
                await apiFetch("/api/saved-searches", {
                  method: "POST",
                  body: JSON.stringify({
                    name,
                    q: values.q,
                    category: values.category === "any" ? undefined : values.category,
                    workMode: values.workMode === "any" ? undefined : values.workMode,
                    remoteOnly: values.remoteOnly,
                  }),
                });
                setSavedSearch(name);
              }}
            >
              Save this search
            </Button>
          </Flex>
          {savedSearch ? (
            <Callout.Root color="green">
              <Callout.Text>Saved “{savedSearch}”. New matches show up in Inbox.</Callout.Text>
            </Callout.Root>
          ) : null}
        </Flex>
      </form>
      {isLoading || isFetching ? <Text color="gray">Searching…</Text> : null}
      <Grid columns={{ initial: "1", md: "2" }} gap="4">
        {data?.jobs.map((job) => (
          <JobCard key={job.id} job={job} reasons={matchReasons(job, me, submitted.q)} />
        ))}
      </Grid>
      <Flex gap="3" wrap="wrap">
        <Button
          type="button"
          variant="soft"
          disabled={(submitted.offset ?? 0) === 0}
          onClick={() =>
            setSubmitted((current) => ({
              ...current,
              offset: Math.max(0, (current.offset ?? 0) - 12),
            }))
          }
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="soft"
          disabled={!data?.hasMore}
          onClick={() =>
            setSubmitted((current) => ({
              ...current,
              offset: (current.offset ?? 0) + 12,
            }))
          }
        >
          Next
        </Button>
      </Flex>
    </Flex>
  );
}