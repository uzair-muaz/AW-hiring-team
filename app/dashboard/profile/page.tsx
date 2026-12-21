"use client";

import { FieldGroup, FormField, FormSection } from "@/components/form-field";
import { CheckChip, Notice, Page, PageHeader, Panel, SkeletonRows } from "@/components/portal";
import { apiFetch } from "@/lib/api/fetcher";
import { HOME_COUNTRIES, JOB_SECTORS, SHIFT_LABEL, SHIFT_OPTIONS, profileSchema, splitList, toNumber } from "@/lib/forms/schemas";
import { useMe } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import type { UserMe } from "@/lib/types/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Checkbox, Select, TextField } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { data: me, isLoading } = useMe();
  if (isLoading || !me) {
    return (
      <Page narrow>
        <Panel flush>
          <SkeletonRows rows={5} label="Loading profile" />
        </Panel>
      </Page>
    );
  }
  return <ProfileForm me={me} />;
}

function ProfileForm({ me }: { me: UserMe }) {
  const qc = useQueryClient();
  const [saved, setSaved] = useState(false);
  // Sectors are chosen from AW's list; anything else already on the profile is kept as it is.
  const [sectors, setSectors] = useState<string[]>(me.preferences?.categories ?? []);
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: me.profile?.displayName ?? "",
      headline: me.profile?.headline ?? "",
      phone: me.profile?.phone ?? "",
      neighborhood: me.profile?.neighborhood ?? "",
      languages: me.profile?.languages?.join(", ") ?? "",
      city: me.profile?.city ?? "",
      region: me.profile?.region ?? "",
      // New accounts used to default to "US"; show that as not chosen.
      country: me.profile?.country && me.profile.country !== "US" ? me.profile.country : "",
      lat: me.profile?.lat?.toString() ?? "",
      lng: me.profile?.lng?.toString() ?? "",
      skills: me.profile?.skills?.join(", ") ?? "",
      yearsExperience: me.profile?.yearsExperience?.toString() ?? "",
      categories: me.preferences?.categories?.join(", ") ?? "",
      remote: me.preferences?.workModes?.includes("remote") ?? false,
      hybrid: me.preferences?.workModes?.includes("hybrid") ?? false,
      onsite: me.preferences?.workModes?.includes("onsite") ?? false,
      morning: me.preferences?.shifts?.includes("morning") ?? false,
      afternoon: me.preferences?.shifts?.includes("afternoon") ?? false,
      night: me.preferences?.shifts?.includes("night") ?? false,
      weekend: me.preferences?.shifts?.includes("weekend") ?? false,
      salaryMin: me.preferences?.salaryMin?.toString() ?? "",
      salaryMax: me.preferences?.salaryMax?.toString() ?? "",
      openToRelocate: me.preferences?.openToRelocate ?? false,
    },
  });
  const errors = form.formState.errors;
  const sectorChoices = [...JOB_SECTORS, ...sectors.filter((sector) => !JOB_SECTORS.includes(sector))];
  const isAdmin = me.role === "admin";

  return (
    <Page narrow>
      <PageHeader
        title="Profile"
        description={
          isAdmin
            ? "Your name as it appears on recruiter notes."
            : "This is what the recruitment team sees when you apply. Your sectors and shifts also decide which roles you are shown first."
        }
      />
      <form
        onChange={() => setSaved(false)}
        onSubmit={form.handleSubmit(async (values) => {
          const shifts = SHIFT_OPTIONS.filter((shift) => values[shift]);
          try {
            await apiFetch("/api/profile", {
              method: "PATCH",
              body: JSON.stringify({
                displayName: values.displayName || null,
                headline: values.headline || null,
                phone: values.phone || null,
                neighborhood: values.neighborhood || null,
                languages: splitList(values.languages),
                city: values.city || null,
                region: values.region || null,
                country: values.country || null,
                skills: splitList(values.skills),
                yearsExperience: toNumber(values.yearsExperience),
                categories: sectors,
                // Every role is on site, so the work-mode preference is left as it was.
                salaryMin: toNumber(values.salaryMin),
                salaryMax: toNumber(values.salaryMax),
                openToRelocate: values.openToRelocate,
                shifts,
              }),
            });
            await qc.invalidateQueries({ queryKey: queryKeys.auth.me() });
            await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
            setSaved(true);
          } catch (cause) {
            form.setError("root", { message: cause instanceof Error ? cause.message : "Could not save your profile." });
          }
        })}
      >
        <Panel>
          <FormSection title="About you" description="Your name and how to reach you.">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full name" error={errors.displayName?.message}>
                <TextField.Root autoComplete="name" {...form.register("displayName")} />
              </FormField>
              <FormField label="Phone number" hint="With the country code." error={errors.phone?.message}>
                <TextField.Root type="tel" autoComplete="tel" placeholder="+254 700 000 000" {...form.register("phone")} />
              </FormField>
            </div>
            <FormField label="In one line" hint="The work you do and how long you have done it." error={errors.headline?.message}>
              <TextField.Root placeholder="Room attendant with 3 years in a business hotel" {...form.register("headline")} />
            </FormField>
          </FormSection>

          <FormSection title="Where you live" description="Roles are in the UAE. This tells us where you would travel from.">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Country">
                <Controller
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <Select.Root value={field.value || undefined} onValueChange={(value) => { field.onChange(value); setSaved(false); }}>
                      <Select.Trigger placeholder="Choose a country" />
                      <Select.Content>
                        {[...HOME_COUNTRIES, ...(field.value && !HOME_COUNTRIES.includes(field.value) && field.value !== "Other" ? [field.value] : []), "Other"].map(
                          (country) => (
                            <Select.Item key={country} value={country}>
                              {country}
                            </Select.Item>
                          ),
                        )}
                      </Select.Content>
                    </Select.Root>
                  )}
                />
              </FormField>
              <FormField label="City or town">
                <TextField.Root placeholder="Nairobi" {...form.register("city")} />
              </FormField>
              <FormField label="Area" error={errors.neighborhood?.message}>
                <TextField.Root placeholder="Kasarani" {...form.register("neighborhood")} />
              </FormField>
              <FormField label="Languages" hint="Separate with commas." error={errors.languages?.message}>
                <TextField.Root placeholder="English, Swahili" {...form.register("languages")} />
              </FormField>
            </div>
          </FormSection>

          {isAdmin ? null : (
            <>
              <FormSection title="Experience" description="What you can do today.">
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_160px]">
                  <FormField label="Skills" hint="Separate with commas.">
                    <TextField.Root placeholder="Room cleaning, Linen and laundry, Guest service" {...form.register("skills")} />
                  </FormField>
                  <FormField label="Years of experience" error={errors.yearsExperience?.message}>
                    <TextField.Root inputMode="numeric" {...form.register("yearsExperience")} />
                  </FormField>
                </div>
              </FormSection>

              <FormSection title="The work you want" description="Used to rank the roles we recommend to you.">
                <FieldGroup label="Sectors" hint="Choose every sector you would work in.">
                  {sectorChoices.map((sector) => (
                    <CheckChip
                      key={sector}
                      checked={sectors.includes(sector)}
                      onChange={(checked) => {
                        setSaved(false);
                        setSectors((current) => (checked ? [...current, sector] : current.filter((item) => item !== sector)));
                      }}
                    >
                      {sector}
                    </CheckChip>
                  ))}
                </FieldGroup>
                <FieldGroup label="Shifts you can work">
                  {SHIFT_OPTIONS.map((shift) => (
                    <Controller
                      key={shift}
                      control={form.control}
                      name={shift}
                      render={({ field }) => (
                        <CheckChip checked={field.value} onChange={field.onChange}>
                          {SHIFT_LABEL[shift]}
                        </CheckChip>
                      )}
                    />
                  ))}
                </FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Monthly pay you expect, from" hint="In AED." error={errors.salaryMin?.message}>
                    <TextField.Root inputMode="numeric" placeholder="1500" {...form.register("salaryMin")} />
                  </FormField>
                  <FormField label="To" hint="In AED." error={errors.salaryMax?.message}>
                    <TextField.Root inputMode="numeric" placeholder="2200" {...form.register("salaryMax")} />
                  </FormField>
                </div>
                <Controller
                  control={form.control}
                  name="openToRelocate"
                  render={({ field }) => (
                    <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-dash-text">
                      <Checkbox checked={field.value} onCheckedChange={(checked) => { field.onChange(checked === true); setSaved(false); }} />
                      I am ready to move to the UAE for work
                    </label>
                  )}
                />
              </FormSection>
            </>
          )}
        </Panel>

        {errors.root ? (
          <Notice tone="danger" className="mt-4">
            {errors.root.message}
          </Notice>
        ) : null}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-dash-muted-strong">
            Signed in as {me.email}
            {me.signIn === "google" ? " with Google" : me.signIn === "both" ? ", with Google or a password" : ""}.
          </p>
          <div className="flex items-center gap-3">
            <span aria-live="polite" className="text-[13px] font-semibold text-dash-success">
              {saved ? "Profile saved" : ""}
            </span>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </div>
      </form>
    </Page>
  );
}
