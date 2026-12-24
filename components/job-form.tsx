"use client";

import { FieldGroup, FormField } from "@/components/form-field";
import { Notice } from "@/components/portal";
import { DrawerFooter } from "@/components/side-drawer";
import { apiFetch } from "@/lib/api/fetcher";
import {
  EMPLOYMENT_LABEL,
  JOB_SECTORS,
  JOB_SHIFTS,
  PAY_CURRENCIES,
  PAY_UNITS,
  PAY_UNIT_LABEL,
  SHIFT_LABEL,
  deadlineToDate,
  deadlineToIso,
  newJobSchema,
  questionLines,
  toNumber,
} from "@/lib/forms/schemas";
import { QUESTIONS_MAX } from "@/lib/forms/rules";
import { useJobQuestions } from "@/lib/hooks/queries";
import { PROVISIONS, PROVISION_LABEL, PROVISION_STATES, type ProvisionState } from "@/lib/jobs/provisions";
import { queryKeys } from "@/lib/query-keys";
import type { JobDetail } from "@/lib/types/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Checkbox, Select, TextArea, TextField } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useId } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

type JobValues = z.infer<typeof newJobSchema>;

const empty: JobValues = {
  title: "",
  description: "",
  requirements: "",
  companyName: "",
  category: JOB_SECTORS[0],
  siteName: "",
  neighborhood: "",
  city: "Dubai",
  region: "",
  shift: "morning",
  hoursPerWeek: "48",
  headcount: "1",
  payUnit: "month",
  salaryCurrency: "AED",
  salaryMin: "",
  salaryMax: "",
  licenseNote: "",
  provisions: {},
  benefits: "",
  contractLength: "",
  deadline: "",
  questions: "",
  workMode: "onsite",
  employmentType: "full_time",
  hiringThisWeek: false,
  experienceNone: false,
  publish: false,
};

const EMPLOYMENT_OPTIONS = ["full_time", "contract", "part_time"] as const;

export function JobForm({
  job,
  onDone,
  onCancel,
}: {
  /** The job to edit; leave out to create one. `applicationCount` locks the screening questions. */
  job?: JobDetail & { applicationCount?: number };
  onDone: () => void;
  onCancel?: () => void;
}) {
  const qc = useQueryClient();
  const formId = useId();
  const hasApplicants = (job?.applicationCount ?? 0) > 0;
  const { data: existingQuestions } = useJobQuestions(job?.slug);
  const form = useForm<JobValues>({
    resolver: zodResolver(newJobSchema),
    defaultValues: job
      ? {
          ...empty,
          title: job.title,
          description: job.description,
          requirements: job.requirements,
          companyName: job.companyName,
          category: job.category,
          siteName: job.siteName ?? "",
          neighborhood: job.neighborhood ?? "",
          city: job.city ?? "",
          region: job.region ?? "",
          shift: (JOB_SHIFTS as readonly string[]).includes(job.shift ?? "")
            ? (job.shift as JobValues["shift"])
            : "morning",
          hoursPerWeek: job.hoursPerWeek?.toString() ?? "",
          headcount: String(job.headcount || 1),
          payUnit: (PAY_UNITS as readonly string[]).includes(job.payUnit) ? (job.payUnit as JobValues["payUnit"]) : "month",
          salaryCurrency: (PAY_CURRENCIES as readonly string[]).includes(job.salaryCurrency ?? "")
            ? (job.salaryCurrency as JobValues["salaryCurrency"])
            : "AED",
          salaryMin: job.salaryMin?.toString() ?? "",
          salaryMax: job.salaryMax?.toString() ?? "",
          licenseNote: job.licenseNote ?? "",
          provisions: job.provisions,
          benefits: job.benefits ?? "",
          contractLength: job.contractLength ?? "",
          deadline: deadlineToDate(job.applicationDeadline),
          workMode: job.workMode,
          employmentType: job.employmentType,
          hiringThisWeek: job.hiringThisWeek,
          experienceNone: job.experienceNone,
          publish: job.status === "published",
        }
      : empty,
  });
  const errors = form.formState.errors;
  const submitting = form.formState.isSubmitting;

  // An existing job's questions arrive separately; put them in the box unless the recruiter has started typing.
  const { getFieldState, setValue } = form;
  useEffect(() => {
    if (existingQuestions && !getFieldState("questions").isDirty) {
      setValue("questions", existingQuestions.map((question) => question.prompt).join("\n"));
    }
  }, [existingQuestions, getFieldState, setValue]);

  return (
    <form
      id={formId}
      onSubmit={form.handleSubmit(async (values) => {
        const payload = {
          title: values.title,
          description: values.description,
          requirements: values.requirements,
          companyName: values.companyName,
          category: values.category,
          siteName: values.siteName || null,
          neighborhood: values.neighborhood || null,
          city: values.city || null,
          region: values.region || values.city || null,
          shift: values.shift,
          hoursPerWeek: toNumber(values.hoursPerWeek),
          headcount: toNumber(values.headcount) ?? 1,
          payUnit: values.payUnit,
          salaryCurrency: values.salaryCurrency,
          salaryMin: toNumber(values.salaryMin),
          salaryMax: toNumber(values.salaryMax),
          licenseNote: values.licenseNote || null,
          provisions: values.provisions,
          benefits: values.benefits,
          contractLength: values.contractLength || null,
          workMode: values.workMode,
          employmentType: values.employmentType,
          hiringThisWeek: values.hiringThisWeek,
          experienceNone: values.experienceNone,
          applicationDeadline: values.deadline ? deadlineToIso(values.deadline) : null,
          // A new job is a draft unless "Publish now" is ticked. An existing job keeps the status it has:
          // publishing, closing and reopening are done from the job list.
          status: job ? undefined : values.publish ? "published" : "draft",
          // Once candidates have applied the questions are fixed, so they are not sent at all.
          questions: hasApplicants ? undefined : questionLines(values.questions).map((prompt) => ({ prompt, required: true })),
        };
        try {
          if (job) {
            await apiFetch(`/api/jobs/${job.slug}`, { method: "PATCH", body: JSON.stringify(payload) });
          } else {
            await apiFetch("/api/jobs", { method: "POST", body: JSON.stringify(payload) });
          }
          await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
          await qc.invalidateQueries({ queryKey: queryKeys.admin.all });
          onDone();
        } catch (error) {
          form.setError("root", { message: error instanceof Error && error.message ? error.message : "The job could not be saved. Try again." });
          document.getElementById(`${formId}-top`)?.scrollIntoView({ block: "nearest" });
        }
      })}
    >
      <div id={`${formId}-top`} className="flex flex-col gap-4">
        {errors.root ? <Notice tone="danger">{errors.root.message}</Notice> : null}

        <Legend>The role</Legend>
        <FormField label="Job title" error={errors.title?.message}>
          <TextField.Root {...form.register("title")} placeholder="Room Attendant" maxLength={120} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Employer" error={errors.companyName?.message}>
            <TextField.Root {...form.register("companyName")} placeholder="Hotel or company name" />
          </FormField>
          <FormField label="Sector" error={errors.category?.message}>
            <Controller
              control={form.control}
              name="category"
              render={({ field }) => (
                <Select.Root value={field.value} onValueChange={field.onChange}>
                  <Select.Trigger />
                  <Select.Content>
                    {(JOB_SECTORS.includes(field.value) ? JOB_SECTORS : [field.value, ...JOB_SECTORS]).map((sector) => (
                      <Select.Item key={sector} value={sector}>
                        {sector}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
              )}
            />
          </FormField>
        </div>
        <FormField label="What the person does" error={errors.description?.message}>
          <TextArea rows={5} {...form.register("description")} placeholder="The daily work, the team and who the person reports to." />
        </FormField>
        <FormField label="Requirements" hint="One per line: experience, language, fitness." error={errors.requirements?.message}>
          <TextArea rows={4} {...form.register("requirements")} placeholder={"One per line, for example:\n1 year in a hotel or serviced residence\nBasic English"} />
        </FormField>

        <Legend>Where and when</Legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="City" error={errors.city?.message}>
            <TextField.Root {...form.register("city")} placeholder="Dubai" />
          </FormField>
          <FormField label="Area" error={errors.neighborhood?.message}>
            <TextField.Root {...form.register("neighborhood")} placeholder="Deira" />
          </FormField>
          <FormField label="Workplace" className="sm:col-span-2" error={errors.siteName?.message}>
            <TextField.Root {...form.register("siteName")} placeholder="Hotel, site or depot name" />
          </FormField>
          <FormField label="Shift">
            <Controller
              control={form.control}
              name="shift"
              render={({ field }) => (
                <Select.Root value={field.value} onValueChange={field.onChange}>
                  <Select.Trigger />
                  <Select.Content>
                    {JOB_SHIFTS.map((shift) => (
                      <Select.Item key={shift} value={shift}>
                        {SHIFT_LABEL[shift]}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
              )}
            />
          </FormField>
          <FormField label="Hours a week" error={errors.hoursPerWeek?.message}>
            <TextField.Root inputMode="numeric" {...form.register("hoursPerWeek")} placeholder="48" />
          </FormField>
          <FormField label="Contract">
            <Controller
              control={form.control}
              name="employmentType"
              render={({ field }) => (
                <Select.Root value={field.value} onValueChange={field.onChange}>
                  <Select.Trigger />
                  <Select.Content>
                    {(EMPLOYMENT_OPTIONS as readonly string[]).includes(field.value)
                      ? null
                      : <Select.Item value={field.value}>{EMPLOYMENT_LABEL[field.value]}</Select.Item>}
                    {EMPLOYMENT_OPTIONS.map((type) => (
                      <Select.Item key={type} value={type}>
                        {EMPLOYMENT_LABEL[type]}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
              )}
            />
          </FormField>
          <FormField label="Positions to fill" error={errors.headcount?.message}>
            <TextField.Root inputMode="numeric" {...form.register("headcount")} placeholder="1" />
          </FormField>
          <FormField
            label="Closing date"
            hint="The last day candidates can apply, Gulf time. Leave empty to keep the role open."
            error={errors.deadline?.message}
            className="sm:col-span-2"
          >
            <TextField.Root type="date" {...form.register("deadline")} />
          </FormField>
        </div>

        <Legend>Pay and conditions</Legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Pay from" error={errors.salaryMin?.message}>
            <TextField.Root inputMode="numeric" {...form.register("salaryMin")} placeholder="1500" />
          </FormField>
          <FormField label="Pay to" error={errors.salaryMax?.message}>
            <TextField.Root inputMode="numeric" {...form.register("salaryMax")} placeholder="1800" />
          </FormField>
          <FormField label="Currency">
            <Controller
              control={form.control}
              name="salaryCurrency"
              render={({ field }) => (
                <Select.Root value={field.value} onValueChange={field.onChange}>
                  <Select.Trigger />
                  <Select.Content>
                    {PAY_CURRENCIES.map((currency) => (
                      <Select.Item key={currency} value={currency}>
                        {currency}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
              )}
            />
          </FormField>
          <FormField label="Paid">
            <Controller
              control={form.control}
              name="payUnit"
              render={({ field }) => (
                <Select.Root value={field.value} onValueChange={field.onChange}>
                  <Select.Trigger />
                  <Select.Content>
                    {PAY_UNITS.map((unit) => (
                      <Select.Item key={unit} value={unit}>
                        {PAY_UNIT_LABEL[unit]}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
              )}
            />
          </FormField>
          <FormField label="Contract length" hint="Leave empty if it is not agreed yet." className="sm:col-span-2" error={errors.contractLength?.message}>
            <TextField.Root {...form.register("contractLength")} placeholder="2 years, renewable" />
          </FormField>
          <FieldGroup
            label="What comes with the job"
            hint="Candidates see each line as you set it here, “Not confirmed” included. Mark one as provided only when the employer has said so."
            className="sm:col-span-2"
          >
            <div className="grid w-full gap-x-4 gap-y-3 sm:grid-cols-2">
              {PROVISIONS.map(({ key, label }) => (
                <Controller
                  key={key}
                  control={form.control}
                  name={`provisions.${key}`}
                  render={({ field }) => (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[14px] text-dash-text">{label}</span>
                      <div className="w-[148px] shrink-0">
                        <Select.Root
                          value={field.value ?? "unconfirmed"}
                          onValueChange={(value: ProvisionState) => field.onChange(value === "unconfirmed" ? undefined : value)}
                        >
                          <Select.Trigger aria-label={label} />
                          <Select.Content>
                            {PROVISION_STATES.map((state) => (
                              <Select.Item key={state} value={state}>
                                {PROVISION_LABEL[state]}
                              </Select.Item>
                            ))}
                          </Select.Content>
                        </Select.Root>
                      </div>
                    </div>
                  )}
                />
              ))}
            </div>
          </FieldGroup>
          <FormField
            label="Anything else the employer provides"
            hint="One per line, and only what the employer has confirmed."
            className="sm:col-span-2"
            error={errors.benefits?.message}
          >
            <TextArea rows={3} {...form.register("benefits")} placeholder={"One per line, for example:\nOvertime pay above 48 hours a week\nUniform and laundry"} />
          </FormField>
          <FormField label="Licence or certificate" hint="Leave empty if none is needed." className="sm:col-span-2" error={errors.licenseNote?.message}>
            <TextField.Root {...form.register("licenseNote")} placeholder="Forklift licence, food hygiene certificate" />
          </FormField>
        </div>

        <div className="flex flex-col gap-2.5">
          <Check name="hiringThisWeek" label="Hiring this week: mark the role as urgent" form={form} />
          <Check name="experienceNone" label="No experience needed" form={form} />
          {!job ? <Check name="publish" label="Publish now, so candidates can apply" form={form} /> : null}
        </div>

        <Legend>Screening questions</Legend>
        {hasApplicants ? (
          <div>
            <p className="text-[13px] leading-relaxed text-dash-muted-strong">
              Candidates have already answered these, so they can no longer change. To ask different questions, duplicate the job.
            </p>
            {existingQuestions?.length ? (
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-[14px] text-dash-text">
                {existingQuestions.map((question) => (
                  <li key={question.id}>{question.prompt}</li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-[14px] text-dash-text">This job has no screening questions.</p>
            )}
          </div>
        ) : (
          <FormField
            label="Questions for applicants"
            hint={`One per line, up to ${QUESTIONS_MAX}. Every applicant has to answer them.`}
            error={errors.questions?.message}
          >
            <TextArea rows={4} {...form.register("questions")} placeholder="Do you hold a passport valid for at least 12 more months?" />
          </FormField>
        )}
      </div>

      <DrawerFooter>
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" form={formId} disabled={submitting}>
          {submitting ? "Saving…" : job ? "Save changes" : "Create job"}
        </Button>
      </DrawerFooter>
    </form>
  );
}

function Legend({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-2 border-b border-dash-border pb-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-dash-muted-strong first:mt-0">
      {children}
    </p>
  );
}

function Check({
  name,
  label,
  form,
}: {
  name: "hiringThisWeek" | "experienceNone" | "publish";
  label: string;
  form: ReturnType<typeof useForm<JobValues>>;
}) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-dash-text">
          <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
          {label}
        </label>
      )}
    />
  );
}
