"use client";

import { FormField } from "@/components/form-field";
import { apiFetch } from "@/lib/api/fetcher";
import { JOB_CATEGORIES, newJobSchema, toNumber } from "@/lib/forms/schemas";
import { useJobDetail } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import type { JobDetail } from "@/lib/types/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Callout, Flex, Grid, Heading, Select, Text, TextArea, TextField } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

const editSchema = newJobSchema.omit({ publish: true });
type EditValues = z.infer<typeof editSchema>;

export default function EditJobPage() {
  return (
    <Suspense fallback={<Text color="gray">Loading job…</Text>}>
      <EditJobContent />
    </Suspense>
  );
}

function EditJobContent() {
  const params = useParams<{ slug: string }>();
  const { data, isLoading } = useJobDetail(params.slug);
  if (isLoading) return <Text color="gray">Loading job…</Text>;
  if (!data?.job) return <Callout.Root color="red"><Callout.Text>Job not found.</Callout.Text></Callout.Root>;
  return <EditJobForm job={data.job} />;
}

function EditJobForm({ job }: { job: JobDetail }) {
  const router = useRouter();
  const qc = useQueryClient();
  const form = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      title: job.title,
      description: job.description,
      requirements: job.requirements,
      category: job.category,
      city: job.city ?? "",
      region: job.region ?? "",
      lat: "",
      lng: "",
      workMode: job.workMode,
      employmentType: job.employmentType,
      salaryMin: job.salaryMin?.toString() ?? "",
      salaryMax: job.salaryMax?.toString() ?? "",
    },
  });

  return (
    <Flex direction="column" gap="5" style={{ maxWidth: 760 }}>
      <Button asChild variant="ghost" style={{ alignSelf: "flex-start" }}>
        <Link href="/dashboard/admin/jobs">Back to jobs</Link>
      </Button>
      <Heading size="6">Edit {job.title}</Heading>
      <form
        onSubmit={form.handleSubmit(async (values) => {
          try {
            await apiFetch(`/api/jobs/${job.slug}`, {
              method: "PATCH",
              body: JSON.stringify({
                title: values.title,
                description: values.description,
                requirements: values.requirements,
                category: values.category,
                city: values.city,
                region: values.region,
                lat: toNumber(values.lat),
                lng: toNumber(values.lng),
                workMode: values.workMode,
                employmentType: values.employmentType,
                salaryMin: toNumber(values.salaryMin),
                salaryMax: toNumber(values.salaryMax),
              }),
            });
            await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
            router.push("/dashboard/admin/jobs");
          } catch (error) {
            form.setError("root", {
              message: error instanceof Error ? error.message : "Could not save",
            });
          }
        })}
      >
        <Flex direction="column" gap="4">
          {form.formState.errors.root ? (
            <Callout.Root color="red"><Callout.Text>{form.formState.errors.root.message}</Callout.Text></Callout.Root>
          ) : null}
          <FormField label="Title" error={form.formState.errors.title?.message}>
            <TextField.Root {...form.register("title")} />
          </FormField>
          <FormField label="Description" error={form.formState.errors.description?.message}>
            <TextArea rows={5} {...form.register("description")} />
          </FormField>
          <FormField label="Requirements">
            <TextArea rows={4} {...form.register("requirements")} />
          </FormField>
          <Grid columns={{ initial: "1", sm: "2" }} gap="3">
            <FormField label="Category">
              <Controller
                control={form.control}
                name="category"
                render={({ field }) => (
                  <Select.Root value={field.value} onValueChange={field.onChange}>
                    <Select.Trigger />
                    <Select.Content>
                      {JOB_CATEGORIES.map((category) => (
                        <Select.Item key={category} value={category}>{category}</Select.Item>
                      ))}
                      {JOB_CATEGORIES.includes(job.category as (typeof JOB_CATEGORIES)[number]) ? null : (
                        <Select.Item value={job.category}>{job.category}</Select.Item>
                      )}
                    </Select.Content>
                  </Select.Root>
                )}
              />
            </FormField>
            <FormField label="City">
              <TextField.Root {...form.register("city")} />
            </FormField>
            <FormField label="Work mode">
              <Controller
                control={form.control}
                name="workMode"
                render={({ field }) => (
                  <Select.Root value={field.value} onValueChange={field.onChange}>
                    <Select.Trigger />
                    <Select.Content>
                      <Select.Item value="remote">Remote</Select.Item>
                      <Select.Item value="hybrid">Hybrid</Select.Item>
                      <Select.Item value="onsite">Onsite</Select.Item>
                    </Select.Content>
                  </Select.Root>
                )}
              />
            </FormField>
            <FormField label="Employment">
              <Controller
                control={form.control}
                name="employmentType"
                render={({ field }) => (
                  <Select.Root value={field.value} onValueChange={field.onChange}>
                    <Select.Trigger />
                    <Select.Content>
                      <Select.Item value="full_time">Full time</Select.Item>
                      <Select.Item value="part_time">Part time</Select.Item>
                      <Select.Item value="contract">Contract</Select.Item>
                      <Select.Item value="internship">Internship</Select.Item>
                    </Select.Content>
                  </Select.Root>
                )}
              />
            </FormField>
            <FormField label="Salary minimum" error={form.formState.errors.salaryMin?.message}>
              <TextField.Root {...form.register("salaryMin")} />
            </FormField>
            <FormField label="Salary maximum" error={form.formState.errors.salaryMax?.message}>
              <TextField.Root {...form.register("salaryMax")} />
            </FormField>
          </Grid>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving…" : "Save changes"}
          </Button>
        </Flex>
      </form>
    </Flex>
  );
}