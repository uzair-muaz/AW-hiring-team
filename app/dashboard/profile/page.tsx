"use client";

import { FormField } from "@/components/form-field";
import { apiFetch } from "@/lib/api/fetcher";
import { profileSchema, splitList, toNumber } from "@/lib/forms/schemas";
import { useMe } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Callout, Checkbox, Flex, Grid, Heading, Text, TextField } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import type { UserMe } from "@/lib/types/api";

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { data: me, isLoading } = useMe();
  if (isLoading || !me) return <Text color="gray">Loading profile…</Text>;
  return <ProfileForm me={me} />;
}

function ProfileForm({ me }: { me: UserMe }) {
  const qc = useQueryClient();
  const [saved, setSaved] = useState(false);
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: me.profile?.displayName ?? "",
      headline: me.profile?.headline ?? "",
      city: me.profile?.city ?? "",
      region: me.profile?.region ?? "",
      lat: me.profile?.lat?.toString() ?? "",
      lng: me.profile?.lng?.toString() ?? "",
      skills: me.profile?.skills?.join(", ") ?? "",
      yearsExperience: me.profile?.yearsExperience?.toString() ?? "",
      categories: me.preferences?.categories?.join(", ") ?? "",
      remote: me.preferences?.workModes?.includes("remote") ?? false,
      hybrid: me.preferences?.workModes?.includes("hybrid") ?? false,
      onsite: me.preferences?.workModes?.includes("onsite") ?? false,
      salaryMin: me.preferences?.salaryMin?.toString() ?? "",
      salaryMax: me.preferences?.salaryMax?.toString() ?? "",
      openToRelocate: me.preferences?.openToRelocate ?? false,
    },
  });

  return (
    <Flex direction="column" gap="5" style={{ maxWidth: 720 }}>
      <Flex direction="column" gap="1">
        <Heading size="6">Profile and preferences</Heading>
        <Text size="2" color="gray">
          Location and categories feed search ranking and recommendations.
        </Text>
      </Flex>
      <form
        onSubmit={form.handleSubmit(async (values) => {
          const workModes = [
            values.remote ? "remote" : null,
            values.hybrid ? "hybrid" : null,
            values.onsite ? "onsite" : null,
          ].filter(Boolean);
          await apiFetch("/api/profile", {
            method: "PATCH",
            body: JSON.stringify({
              displayName: values.displayName || null,
              headline: values.headline || null,
              city: values.city || null,
              region: values.region || null,
              lat: toNumber(values.lat),
              lng: toNumber(values.lng),
              skills: splitList(values.skills),
              yearsExperience: toNumber(values.yearsExperience),
              categories: splitList(values.categories),
              workModes,
              salaryMin: toNumber(values.salaryMin),
              salaryMax: toNumber(values.salaryMax),
              openToRelocate: values.openToRelocate,
            }),
          });
          await qc.invalidateQueries({ queryKey: queryKeys.auth.me() });
          setSaved(true);
        })}
      >
        <Flex direction="column" gap="4">
          {saved ? (
            <Callout.Root color="green">
              <Callout.Text>Profile saved.</Callout.Text>
            </Callout.Root>
          ) : null}
          <Grid columns={{ initial: "1", sm: "2" }} gap="3">
            <FormField label="Display name" error={form.formState.errors.displayName?.message}>
              <TextField.Root {...form.register("displayName")} />
            </FormField>
            <FormField label="Headline" error={form.formState.errors.headline?.message}>
              <TextField.Root {...form.register("headline")} />
            </FormField>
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
          </Grid>
          <FormField label="Skills, comma separated">
            <TextField.Root {...form.register("skills")} />
          </FormField>
          <FormField label="Years of experience" error={form.formState.errors.yearsExperience?.message}>
            <TextField.Root {...form.register("yearsExperience")} />
          </FormField>
          <FormField label="Preferred categories, comma separated">
            <TextField.Root {...form.register("categories")} />
          </FormField>
          <Flex gap="4" wrap="wrap">
            {(["remote", "hybrid", "onsite"] as const).map((mode) => (
              <Controller
                key={mode}
                control={form.control}
                name={mode}
                render={({ field }) => (
                  <Text as="label" size="2">
                    <Flex align="center" gap="2">
                      <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
                      {mode}
                    </Flex>
                  </Text>
                )}
              />
            ))}
          </Flex>
          <Grid columns={{ initial: "1", sm: "2" }} gap="3">
            <FormField label="Salary minimum" error={form.formState.errors.salaryMin?.message}>
              <TextField.Root {...form.register("salaryMin")} />
            </FormField>
            <FormField label="Salary maximum" error={form.formState.errors.salaryMax?.message}>
              <TextField.Root {...form.register("salaryMax")} />
            </FormField>
          </Grid>
          <Controller
            control={form.control}
            name="openToRelocate"
            render={({ field }) => (
              <Text as="label" size="2">
                <Flex align="center" gap="2">
                  <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
                  Open to relocate
                </Flex>
              </Text>
            )}
          />
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving…" : "Save profile"}
          </Button>
        </Flex>
      </form>
    </Flex>
  );
}