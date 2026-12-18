"use client";

import { FormField } from "@/components/form-field";
import { apiFetch } from "@/lib/api/fetcher";
import { JOB_CATEGORIES, newJobSchema, toNumber } from "@/lib/forms/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Callout,
  Checkbox,
  Flex,
  Grid,
  Heading,
  Select,
  Text,
  TextArea,
  TextField,
} from "@radix-ui/themes";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

type NewJobValues = z.infer<typeof newJobSchema>;

export default function NewJobPage() {
  const router = useRouter();
  const [questionsText, setQuestionsText] = useState("");
  const form = useForm<NewJobValues>({
    resolver: zodResolver(newJobSchema),
    defaultValues: {
      title: "",
      description: "",
      requirements: "",
      category: "Engineering",
      city: "",
      region: "",
      lat: "",
      lng: "",
      workMode: "remote",
      employmentType: "full_time",
      salaryMin: "",
      salaryMax: "",
      publish: false,
    },
  });

  return (
    <Flex direction="column" gap="5" style={{ maxWidth: 760 }}>
      <Heading size="6">Create job</Heading>
      <form
        onSubmit={form.handleSubmit(async (values) => {
          try {
          await apiFetch("/api/jobs", {
            method: "POST",
            body: JSON.stringify({
              title: values.title,
              description: values.description,
              requirements: values.requirements,
              category: values.category,
              city: values.city || undefined,
              region: values.region || undefined,
              lat: toNumber(values.lat) ?? undefined,
              lng: toNumber(values.lng) ?? undefined,
              workMode: values.workMode,
              employmentType: values.employmentType,
              salaryMin: toNumber(values.salaryMin) ?? undefined,
              salaryMax: toNumber(values.salaryMax) ?? undefined,
              status: values.publish ? "published" : "draft",
              questions: questionsText
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((prompt) => ({ prompt, required: true })),
            }),
          });
          router.push("/dashboard/admin/jobs");
          } catch (error) {
            form.setError("root", {
              message: error instanceof Error ? error.message : "Failed to create job",
            });
          }
        })}
      >
        <Flex direction="column" gap="4">
          {form.formState.errors.root ? (
            <Callout.Root color="red">
              <Callout.Text>{form.formState.errors.root.message}</Callout.Text>
            </Callout.Root>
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
          <FormField label="Category" error={form.formState.errors.category?.message}>
            <Controller
              control={form.control}
              name="category"
              render={({ field }) => (
                <Select.Root value={field.value} onValueChange={field.onChange}>
                  <Select.Trigger />
                  <Select.Content>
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
          <Grid columns={{ initial: "1", sm: "2" }} gap="3">
            <FormField label="City">
              <TextField.Root {...form.register("city")} />
            </FormField>
            <FormField label="Region">
              <TextField.Root {...form.register("region")} />
            </FormField>
            <FormField label="Latitude" error={form.formState.errors.lat?.message}>
              <TextField.Root {...form.register("lat")} />
            </FormField>
            <FormField label="Longitude" error={form.formState.errors.lng?.message}>
              <TextField.Root {...form.register("lng")} />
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
          <FormField label="Screening questions, one per line">
            <TextArea rows={4} value={questionsText} onChange={(event) => setQuestionsText(event.target.value)} />
          </FormField>
          <Controller
            control={form.control}
            name="publish"
            render={({ field }) => (
              <Text as="label" size="2">
                <Flex align="center" gap="2">
                  <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
                  Publish immediately
                </Flex>
              </Text>
            )}
          />
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving…" : "Save job"}
          </Button>
        </Flex>
      </form>
    </Flex>
  );
}