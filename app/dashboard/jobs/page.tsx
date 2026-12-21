"use client";

import { FormField } from "@/components/form-field";
import { JobCard, JobList } from "@/components/job-card";
import { EmptyState, InlineLink, Notice, Page, PageHeader, SkeletonRows, Tag } from "@/components/portal";
import { DrawerFooter, SideDrawer } from "@/components/side-drawer";
import { apiFetch } from "@/lib/api/fetcher";
import { JOB_SECTORS, JOB_SHIFTS, SHIFT_LABEL, jobSearchSchema } from "@/lib/forms/schemas";
import { useJobSearch, useMe } from "@/lib/hooks/queries";
import { matchReasons } from "@/lib/match-reasons";
import { queryKeys } from "@/lib/query-keys";
import type { JobSearchParams } from "@/lib/types/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Checkbox, Select, TextField } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import { BellRing, Search } from "lucide-react";
import { useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { z } from "zod";

type SearchValues = z.infer<typeof jobSearchSchema>;

const PAGE_SIZE = 12;
const blank: SearchValues = { q: "", category: "any", workMode: "any", shift: "any", hiringThisWeek: false, remoteOnly: false };

const FIRST_PAGE: JobSearchParams = { q: "", offset: 0, limit: PAGE_SIZE };
const noSubscription = () => () => {};

/** The filters a job-alert link carries in the address, or null when it carries none. */
function fromAddress(search: string): SearchValues | null {
  const sp = new URLSearchParams(search);
  if (!sp.toString()) return null;
  return {
    q: sp.get("q") ?? "",
    category: sp.get("category") ?? "any",
    workMode: (sp.get("workMode") as SearchValues["workMode"]) || "any",
    shift: sp.get("shift") ?? "any",
    hiringThisWeek: sp.get("hiringThisWeek") === "true",
    remoteOnly: sp.get("remoteOnly") === "true",
  };
}

function toParams(values: SearchValues): JobSearchParams {
  return {
    q: values.q,
    category: values.category === "any" ? undefined : values.category,
    workMode: values.workMode === "any" ? undefined : values.workMode,
    shift: values.shift === "any" ? undefined : values.shift,
    hiringThisWeek: values.hiringThisWeek,
    remoteOnly: values.remoteOnly,
    offset: 0,
    limit: PAGE_SIZE,
  };
}

export default function JobsSearchPage() {
  const { data: me } = useMe();
  const qc = useQueryClient();
  // Every role is on site in the UAE and candidates apply from abroad, so distance plays no part in the search.
  // A job alert links here with its filters in the address. They are the search until the candidate runs their own.
  const address = useSyncExternalStore(noSubscription, () => window.location.search, () => "");
  const linked = useMemo(() => fromAddress(address), [address]);
  const [own, setSubmitted] = useState<JobSearchParams | null>(null);
  const submitted = own ?? (linked ? toParams(linked) : FIRST_PAGE);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertName, setAlertName] = useState("");
  const [alertError, setAlertError] = useState<string | null>(null);
  const [savingAlert, setSavingAlert] = useState(false);
  const [savedAlert, setSavedAlert] = useState<string | null>(null);
  const alertFormId = useId();
  const form = useForm<SearchValues>({ resolver: zodResolver(jobSearchSchema), defaultValues: blank });

  const { data, isLoading, isFetching, error } = useJobSearch(submitted, true);

  useEffect(() => {
    if (linked) form.reset(linked);
  }, [form, linked]);

  const offset = submitted.offset ?? 0;
  const jobs = data?.jobs ?? [];
  const filters = [
    submitted.q ? `“${submitted.q}”` : null,
    submitted.category ?? null,
    submitted.shift ? `${SHIFT_LABEL[submitted.shift] ?? submitted.shift} shift` : null,
    submitted.hiringThisWeek ? "Hiring this week" : null,
  ].filter(Boolean) as string[];

  function openAlert() {
    const values = form.getValues();
    setAlertName(values.q || (values.category !== "any" ? values.category : "") || (values.shift !== "any" ? `${SHIFT_LABEL[values.shift]} shift roles` : ""));
    setAlertError(null);
    setAlertOpen(true);
  }

  async function saveAlert(event: React.FormEvent) {
    event.preventDefault();
    const values = form.getValues();
    const name = alertName.trim();
    if (name.length < 2) {
      setAlertError("Give the alert a name of at least 2 characters.");
      return;
    }
    setSavingAlert(true);
    setAlertError(null);
    try {
      await apiFetch("/api/saved-searches", {
        method: "POST",
        body: JSON.stringify({
          name,
          q: values.q,
          category: values.category === "any" ? undefined : values.category,
          workMode: values.workMode === "any" ? undefined : values.workMode,
          shift: values.shift === "any" ? undefined : values.shift,
          hiringThisWeek: values.hiringThisWeek,
          remoteOnly: values.remoteOnly,
        }),
      });
      await qc.invalidateQueries({ queryKey: queryKeys.savedSearches.all });
      setSavedAlert(name);
      setAlertOpen(false);
    } catch (cause) {
      setAlertError(cause instanceof Error ? cause.message : "Could not save the alert.");
    } finally {
      setSavingAlert(false);
    }
  }

  const current = { ...blank, ...useWatch({ control: form.control }) };
  const hasFilter = !!current.q.trim() || current.category !== "any" || current.shift !== "any" || current.hiringThisWeek;

  return (
    <Page>
      <PageHeader
        title="Find jobs"
        description="Every role here is on site in the United Arab Emirates. Search by job, employer, sector or city."
      />

      <form
        onSubmit={form.handleSubmit((values) => {
          setSavedAlert(null);
          setSubmitted(toParams(values));
        })}
        className="rounded-md border border-dash-border bg-dash-surface p-4 sm:p-5"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_170px_auto] md:items-end">
          <FormField label="Search" error={form.formState.errors.q?.message}>
            <TextField.Root placeholder="Room attendant, forklift, Abu Dhabi…" {...form.register("q")}>
              <TextField.Slot>
                <Search size={15} strokeWidth={1.75} aria-hidden="true" />
              </TextField.Slot>
            </TextField.Root>
          </FormField>
          <FormField label="Sector">
            <Controller
              control={form.control}
              name="category"
              render={({ field }) => (
                <Select.Root value={field.value} onValueChange={field.onChange}>
                  <Select.Trigger />
                  <Select.Content>
                    <Select.Item value="any">All sectors</Select.Item>
                    {(field.value === "any" || JOB_SECTORS.includes(field.value) ? JOB_SECTORS : [field.value, ...JOB_SECTORS]).map((sector) => (
                      <Select.Item key={sector} value={sector}>
                        {sector}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
              )}
            />
          </FormField>
          <FormField label="Shift">
            <Controller
              control={form.control}
              name="shift"
              render={({ field }) => (
                <Select.Root value={field.value} onValueChange={field.onChange}>
                  <Select.Trigger />
                  <Select.Content>
                    <Select.Item value="any">Any shift</Select.Item>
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
          <Button type="submit">Search</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dash-border pt-3.5">
          <Controller
            control={form.control}
            name="hiringThisWeek"
            render={({ field }) => (
              <label className="flex min-h-8 cursor-pointer items-center gap-2.5 text-[14px] text-dash-text">
                <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
                Only roles hiring this week
              </label>
            )}
          />
          <Button type="button" variant="ghost" onClick={openAlert} disabled={!hasFilter} title={hasFilter ? undefined : "Add a search word or a filter first"}>
            <BellRing size={15} strokeWidth={1.75} aria-hidden="true" />
            Save as job alert
          </Button>
        </div>
      </form>

      {savedAlert ? (
        <Notice tone="success" className="mt-4">
          Job alert “{savedAlert}” saved. When a new role matches, it appears in your inbox.{" "}
          <InlineLink href="/dashboard/searches">See your job alerts</InlineLink>
        </Notice>
      ) : null}

      <div className="mb-3 mt-7 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] font-semibold text-dash-text">{filters.length > 0 ? "Matching roles" : "All open roles"}</h2>
          {filters.map((filter) => (
            <Tag key={filter}>{filter}</Tag>
          ))}
          {filters.length > 0 ? (
            <button
              type="button"
              className="text-[13px] font-semibold text-champagne-ink underline underline-offset-[3px] hover:text-dash-text"
              onClick={() => {
                form.reset(blank);
                setSubmitted(toParams(blank));
              }}
            >
              Clear
            </button>
          ) : null}
        </div>
        <p aria-live="polite" className="text-[13px] text-dash-muted-strong">
          {isFetching ? "Searching…" : jobs.length > 0 ? `Showing ${offset + 1}–${offset + jobs.length}` : ""}
        </p>
      </div>

      {error ? <Notice tone="danger">The search did not load. Try again in a moment.</Notice> : null}
      {isLoading ? (
        <div className="rounded-md border border-dash-border bg-dash-surface">
          <SkeletonRows rows={6} label="Searching" />
        </div>
      ) : jobs.length > 0 ? (
        <JobList>
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} reasons={matchReasons(job, me, submitted.q)} />
          ))}
        </JobList>
      ) : !error ? (
        <EmptyState
          title={offset > 0 ? "No more roles" : "No roles match this search"}
          description="Try a broader word, another sector or any shift. You can also save the search as a job alert and hear when a match is published."
        />
      ) : null}

      {offset > 0 || data?.hasMore ? (
        <div className="mt-5 flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={offset === 0}
            onClick={() => setSubmitted({ ...submitted, offset: Math.max(0, offset - PAGE_SIZE) })}
          >
            Previous
          </Button>
          <span className="text-[13px] text-dash-muted-strong">Page {Math.floor(offset / PAGE_SIZE) + 1}</span>
          <Button
            type="button"
            variant="outline"
            disabled={!data?.hasMore}
            onClick={() => setSubmitted({ ...submitted, offset: offset + PAGE_SIZE })}
          >
            Next
          </Button>
        </div>
      ) : null}

      <SideDrawer
        open={alertOpen}
        title="Save as job alert"
        description="We keep this search. When a new role that matches is published, you get a message in your inbox."
        onClose={() => setAlertOpen(false)}
        size="sm"
        busy={savingAlert}
      >
        <form id={alertFormId} onSubmit={saveAlert} className="flex flex-col gap-5">
          <FormField label="Name of the alert" error={alertError ?? undefined}>
            <TextField.Root value={alertName} onChange={(event) => setAlertName(event.target.value)} placeholder="Housekeeping roles in Dubai" maxLength={80} />
          </FormField>
          <div>
            <p className="text-[13px] font-semibold text-dash-text">It will watch for</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {current.q.trim() ? <Tag>“{current.q.trim()}”</Tag> : null}
              {current.category !== "any" ? <Tag>{current.category}</Tag> : null}
              {current.shift !== "any" ? <Tag>{SHIFT_LABEL[current.shift] ?? current.shift} shift</Tag> : null}
              {current.hiringThisWeek ? <Tag>Hiring this week</Tag> : null}
            </div>
          </div>
          <DrawerFooter>
            <Button type="button" variant="outline" onClick={() => setAlertOpen(false)} disabled={savingAlert}>
              Cancel
            </Button>
            <Button type="submit" form={alertFormId} disabled={savingAlert}>
              {savingAlert ? "Saving…" : "Save alert"}
            </Button>
          </DrawerFooter>
        </form>
      </SideDrawer>
    </Page>
  );
}
