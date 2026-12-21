"use client";

import { ConfirmDrawer } from "@/components/confirm-drawer";
import { FieldGroup, FormField } from "@/components/form-field";
import { JobCard, JobList } from "@/components/job-card";
import { CheckChip, Facts, JobStatusBadge, Notice, Page, PageHeader, Panel, SectionTitle, SkeletonRows, Tag } from "@/components/portal";
import { DrawerFooter, SideDrawer } from "@/components/side-drawer";
import { apiFetch } from "@/lib/api/fetcher";
import { EMPLOYMENT_LABEL, SHIFT_LABEL, SHIFT_OPTIONS, applySchema } from "@/lib/forms/schemas";
import { formatDate, formatLocation, formatPay, formatRelative } from "@/lib/format";
import { useApplyMutation, useJobDetail, useMe, useToggleSaveMutation } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import type { JobListItem } from "@/lib/types/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, TextArea, TextField } from "@radix-ui/themes";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

export default function JobDetailPage() {
  return (
    <Suspense fallback={<Loading />}>
      <JobDetailContent />
    </Suspense>
  );
}

function Loading() {
  return (
    <Page>
      <div className="rounded-md border border-dash-border bg-dash-surface">
        <SkeletonRows rows={4} label="Loading job" />
      </div>
    </Page>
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
    queryFn: () => apiFetch<{ jobs: JobListItem[] }>(`/api/jobs/${params.slug}/similar`),
    enabled: !!params.slug,
  });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const apply = useApplyMutation();
  const save = useToggleSaveMutation();
  const [confirmUnsave, setConfirmUnsave] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const formId = useId();
  const form = useForm<z.infer<typeof applySchema>>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      phone: "",
      neighborhood: "",
      morning: false,
      afternoon: false,
      night: false,
      weekend: false,
      coverNote: "",
    },
  });
  const job = data?.job;

  if (isLoading) return <Loading />;
  if (!job) {
    return (
      <Page narrow>
        <PageHeader title="Role not found" back={{ href: "/dashboard/jobs", label: "All roles" }} />
        <Notice tone="danger">This role does not exist or is no longer open.</Notice>
      </Page>
    );
  }

  const isAdmin = me?.role === "admin";
  const open = job.status === undefined || job.status === "published";
  const requirements = job.requirements.split("\n").map((line) => line.trim()).filter(Boolean);
  const pay = formatPay(job);

  function startApplication() {
    form.reset({
      phone: me?.profile?.phone ?? "",
      neighborhood: [me?.profile?.neighborhood, me?.profile?.city].filter(Boolean).join(", "),
      morning: me?.preferences?.shifts?.includes("morning") ?? false,
      afternoon: me?.preferences?.shifts?.includes("afternoon") ?? false,
      night: me?.preferences?.shifts?.includes("night") ?? false,
      weekend: me?.preferences?.shifts?.includes("weekend") ?? false,
      coverNote: "",
    });
    apply.reset();
    setApplyOpen(true);
  }

  return (
    <Page>
      <PageHeader
        title={job.title}
        back={isAdmin ? { href: "/dashboard/admin/jobs", label: "Jobs & pipelines" } : { href: "/dashboard/jobs", label: "All roles" }}
        description={`${job.companyName} · ${job.category}`}
      >
        <div className="mt-3 flex flex-wrap gap-2">
          {job.status && job.status !== "published" ? <JobStatusBadge status={job.status} /> : null}
          {job.applied ? <Tag tone="success">You applied</Tag> : null}
          {job.hiringThisWeek ? <Tag tone="accent">Hiring this week</Tag> : null}
          {job.experienceNone ? <Tag>No experience needed</Tag> : null}
          <Tag>{formatLocation(job)}</Tag>
        </div>
      </PageHeader>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="About the role">
            <div className="max-w-[68ch] space-y-3 text-[14.5px] leading-[1.7] text-dash-text">
              {job.description.split(/\n{2,}/).map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
          </Panel>
          {requirements.length > 0 ? (
            <Panel title="What the employer asks for">
              <ul className="max-w-[68ch] space-y-2 text-[14.5px] leading-relaxed text-dash-text">
                {requirements.map((line) => (
                  <li key={line} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-champagne" />
                    {line}
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
          {(questions.data?.questions ?? []).length > 0 ? (
            <Panel title="Questions you will be asked" description="You answer these when you apply.">
              <ol className="list-decimal space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-dash-text marker:text-dash-muted">
                {questions.data?.questions.map((question) => <li key={question.id}>{question.prompt}</li>)}
              </ol>
            </Panel>
          ) : null}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <Panel>
            {pay ? (
              <>
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-dash-muted-strong">Pay</p>
                <p className="mt-1 text-[22px] font-semibold tabular-nums leading-tight text-dash-text">{pay}</p>
              </>
            ) : null}
            <div className={pay ? "mt-3" : undefined}>
              <Facts
                items={[
                  { label: "Location", value: [formatLocation(job), job.country].filter(Boolean).join(", ") },
                  job.siteName ? { label: "Workplace", value: job.siteName } : null,
                  job.shift ? { label: "Shift", value: SHIFT_LABEL[job.shift] ?? job.shift } : null,
                  job.hoursPerWeek ? { label: "Hours", value: `${job.hoursPerWeek} a week` } : null,
                  { label: "Contract", value: EMPLOYMENT_LABEL[job.employmentType] ?? job.employmentType },
                  { label: "Positions", value: job.headcount },
                  job.publishedAt ? { label: "Posted", value: formatRelative(job.publishedAt) } : null,
                  job.applicationDeadline ? { label: "Apply by", value: formatDate(job.applicationDeadline) } : null,
                ]}
              />
            </div>
            {job.licenseNote ? (
              <p className="mt-3 rounded-[4px] bg-dash-wash px-3 py-2.5 text-[13px] leading-relaxed text-dash-text">
                <span className="font-semibold">Licence or certificate: </span>
                {job.licenseNote}
              </p>
            ) : null}
            <div className="mt-5 flex flex-col gap-2">
              {job.applied ? (
                <Button asChild size="3">
                  <Link href={job.applicationId ? `/dashboard/applications/${job.applicationId}` : "/dashboard/applications"}>
                    Track your application
                  </Link>
                </Button>
              ) : open ? (
                <Button size="3" onClick={startApplication}>
                  Apply for this role
                </Button>
              ) : (
                <Notice tone="info">This role is not open for applications.</Notice>
              )}
              {job.saved ? (
                <Button variant="outline" size="3" onClick={() => setConfirmUnsave(true)}>
                  <BookmarkCheck size={16} strokeWidth={1.75} aria-hidden="true" />
                  Saved
                </Button>
              ) : (
                <Button variant="outline" size="3" disabled={save.isPending} onClick={() => save.mutate({ jobId: job.id, saved: false })}>
                  <Bookmark size={16} strokeWidth={1.75} aria-hidden="true" />
                  Save for later
                </Button>
              )}
            </div>
          </Panel>
          <p className="px-1 text-[12.5px] leading-relaxed text-dash-muted-strong">
            Applying puts you forward for the role. The employer makes the selection, and no stage guarantees an offer or a visa.
          </p>
        </aside>
      </div>

      {similar.data && similar.data.jobs.length > 0 ? (
        <section className="mt-10">
          <SectionTitle>More roles in {job.category}</SectionTitle>
          <JobList>
            {similar.data.jobs.map((item) => (
              <JobCard key={item.id} job={item} />
            ))}
          </JobList>
        </section>
      ) : null}

      <SideDrawer
        open={applyOpen}
        title="Apply for this role"
        description={`${job.title} · ${job.companyName}`}
        onClose={() => setApplyOpen(false)}
        busy={apply.isPending}
      >
        <form
          id={formId}
          onSubmit={form.handleSubmit(async (values) => {
            const shifts = SHIFT_OPTIONS.filter((shift) => values[shift]);
            if (shifts.length === 0) {
              form.setError("morning", { message: "Choose at least one shift" });
              return;
            }
            try {
              const res = await apply.mutateAsync({
                jobId: job.id,
                phone: values.phone,
                neighborhood: values.neighborhood,
                shifts,
                coverNote: values.coverNote || undefined,
                answers: (questions.data?.questions ?? []).map((question) => ({
                  questionId: question.id,
                  answer: answers[question.id] ?? "",
                })),
              });
              router.push(`/dashboard/applications/${res.applicationId}?submitted=1`);
            } catch {
              // The mutation keeps the error; it is shown above the buttons.
            }
          })}
          className="flex flex-col gap-5"
        >
          {job.applicationDeadline ? <Notice tone="accent">Applications close on {formatDate(job.applicationDeadline)}.</Notice> : null}
          <FormField label="Phone number" hint="With the country code, so the recruiter can call or message you." error={form.formState.errors.phone?.message}>
            <TextField.Root type="tel" autoComplete="tel" placeholder="+254 700 000 000" {...form.register("phone")} />
          </FormField>
          <FormField label="Where you live now" hint="Town or area, and the city." error={form.formState.errors.neighborhood?.message}>
            <TextField.Root placeholder="Kasarani, Nairobi" {...form.register("neighborhood")} />
          </FormField>
          <FieldGroup label="Shifts you can work" error={form.formState.errors.morning?.message}>
            {SHIFT_OPTIONS.map((shift) => (
              <Controller
                key={shift}
                control={form.control}
                name={shift}
                render={({ field }) => (
                  <CheckChip
                    checked={field.value}
                    onChange={(checked) => {
                      field.onChange(checked);
                      form.clearErrors("morning");
                    }}
                  >
                    {SHIFT_LABEL[shift]}
                  </CheckChip>
                )}
              />
            ))}
          </FieldGroup>
          {(questions.data?.questions ?? []).map((question) => (
            <FormField key={question.id} label={question.prompt} hint={question.required ? undefined : "Optional"}>
              <TextField.Root
                required={question.required}
                value={answers[question.id] ?? ""}
                onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
              />
            </FormField>
          ))}
          <FormField label="Note to the recruiter" hint="Optional. A line or two about your experience." error={form.formState.errors.coverNote?.message}>
            <TextArea rows={4} {...form.register("coverNote")} />
          </FormField>
          {apply.error ? <Notice tone="danger">{apply.error.message}</Notice> : null}
          <DrawerFooter>
            <Button type="button" variant="outline" onClick={() => setApplyOpen(false)} disabled={apply.isPending}>
              Cancel
            </Button>
            <Button type="submit" form={formId} disabled={apply.isPending}>
              {apply.isPending ? "Sending…" : "Send application"}
            </Button>
          </DrawerFooter>
        </form>
      </SideDrawer>

      <ConfirmDrawer
        open={confirmUnsave}
        title="Remove from saved jobs?"
        description="This role leaves your saved list. You can save it again at any time."
        confirmLabel="Remove"
        pending={save.isPending}
        onCancel={() => setConfirmUnsave(false)}
        onConfirm={() => {
          save.mutate({ jobId: job.id, saved: true }, { onSuccess: () => setConfirmUnsave(false) });
        }}
      >
        <p className="text-[14px] font-semibold text-dash-text">{job.title}</p>
        <p className="text-[13px] text-dash-muted-strong">{job.companyName}</p>
      </ConfirmDrawer>
    </Page>
  );
}
