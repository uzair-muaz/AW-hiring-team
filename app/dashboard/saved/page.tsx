"use client";

import { ConfirmDrawer } from "@/components/confirm-drawer";
import { JobCard, JobList } from "@/components/job-card";
import { EmptyState, Page, PageHeader, SkeletonRows } from "@/components/portal";
import { useSavedJobs, useToggleSaveMutation } from "@/lib/hooks/queries";
import { Button, IconButton } from "@radix-ui/themes";
import { BookmarkX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function SavedJobsPage() {
  const { data, isLoading } = useSavedJobs();
  const save = useToggleSaveMutation();
  const [pending, setPending] = useState<{ id: string; title: string; companyName: string } | null>(null);
  const jobs = data?.jobs ?? [];

  return (
    <Page>
      <PageHeader title="Saved jobs" description="Roles you have kept to look at again. Saving a role does not apply for it." />
      {isLoading ? (
        <div className="rounded-md border border-dash-border bg-dash-surface">
          <SkeletonRows rows={3} label="Loading saved jobs" />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          description="Use “Save for later” on a role and it will be kept here."
          action={
            <Button asChild>
              <Link href="/dashboard/jobs">Find jobs</Link>
            </Button>
          }
        />
      ) : (
        <JobList>
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={{ ...job, saved: false }}
              action={
                <IconButton
                  variant="ghost"
                  color="gray"
                  size="2"
                  className="row-remove"
                  aria-label={`Remove ${job.title} from saved jobs`}
                  title="Remove from saved jobs"
                  onClick={() => setPending({ id: job.id, title: job.title, companyName: job.companyName })}
                >
                  <BookmarkX size={17} strokeWidth={1.75} aria-hidden="true" />
                </IconButton>
              }
            />
          ))}
        </JobList>
      )}
      <ConfirmDrawer
        open={pending !== null}
        title="Remove from saved jobs?"
        description="This role leaves your saved list. You can save it again at any time."
        confirmLabel="Remove"
        pending={save.isPending}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (!pending) return;
          save.mutate({ jobId: pending.id, saved: true }, { onSuccess: () => setPending(null) });
        }}
      >
        <p className="text-[14px] font-semibold text-dash-text">{pending?.title}</p>
        <p className="text-[13px] text-dash-muted-strong">{pending?.companyName}</p>
      </ConfirmDrawer>
    </Page>
  );
}
