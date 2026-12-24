"use client";

import { JobCard, JobList } from "@/components/job-card";
import { EmptyState, Facts, InlineLink, Notice, Page, PageHeader, PageHeaderSkeleton, Panel, SectionTitle, SkeletonRows, StatusBadge } from "@/components/portal";
import { interviewTime } from "@/lib/forms/interview";
import { SHIFT_LABEL } from "@/lib/forms/schemas";
import { isPast } from "@/lib/format";
import { useMe, useMyApplications, useRecommendations } from "@/lib/hooks/queries";
import { matchReasons } from "@/lib/match-reasons";
import { Button } from "@radix-ui/themes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardHomePage() {
  const router = useRouter();
  const { data: me } = useMe();
  const isAdmin = me?.role === "admin";
  const { data, isLoading, error } = useRecommendations();
  const applications = useMyApplications();

  // Recruiters start on their own overview.
  useEffect(() => {
    if (isAdmin) router.replace("/dashboard/admin");
  }, [isAdmin, router]);
  // A recruiter is on the way to the overview: draw nothing of the candidate's home.
  if (isAdmin) return null;
  if (!me) {
    return (
      <Page>
        <PageHeaderSkeleton
          label="Home"
          description="Roles in the United Arab Emirates that fit your profile, and where each of your applications stands."
          actions={
            <Button asChild>
              <Link href="/dashboard/jobs">Find jobs</Link>
            </Button>
          }
        />
        <div className="rounded-md border border-dash-border bg-dash-surface">
          <SkeletonRows rows={5} label="Loading your home page" />
        </div>
      </Page>
    );
  }

  const firstName = me.profile?.displayName?.trim().split(/\s+/)[0];
  const sectors = me.preferences?.categories ?? [];
  const shifts = me.preferences?.shifts ?? [];
  const incomplete = !me.profile?.phone || shifts.length === 0 || sectors.length === 0;
  const open = (applications.data?.applications ?? []).slice(0, 4);
  const jobs = (data?.jobs ?? []).slice(0, 6);
  const interviews = (applications.data?.applications ?? []).filter(({ interview }) => interview && !isPast(interview.startsAt));

  return (
    <Page>
      <PageHeader
        title={firstName ? `Hello, ${firstName}` : "Hello"}
        description="Roles in the United Arab Emirates that fit your profile, and where each of your applications stands."
        actions={
          <Button asChild>
            <Link href="/dashboard/jobs">Find jobs</Link>
          </Button>
        }
      />

      {incomplete ? (
        <Notice tone="accent" className="mb-6">
          Your profile is missing {missing(me.profile?.phone, sectors.length, shifts.length)}. Recruiters need it before they can put you
          forward, and it decides which roles we show you first.{" "}
          <InlineLink href="/dashboard/profile">Complete your profile</InlineLink>
        </Notice>
      ) : null}

      {interviews.map(({ id, job, interview }) => (
        <Notice key={id} tone="accent" className="mb-6">
          <span className="font-semibold">Interview for {job.title}:</span> {interviewTime(interview!.startsAt, "candidate").full}.{" "}
          <InlineLink href={`/dashboard/applications/${id}`}>{interview!.response === "pending" ? "Reply to the invitation" : "See the details"}</InlineLink>
        </Notice>
      ))}

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <SectionTitle aside={<InlineLink href="/dashboard/jobs">Browse all roles</InlineLink>}>Recommended for you</SectionTitle>
          {error ? <Notice tone="danger">We could not load your recommendations. Reload the page to try again.</Notice> : null}
          {isLoading ? (
            <div className="rounded-md border border-dash-border bg-dash-surface">
              <SkeletonRows rows={5} label="Loading recommendations" />
            </div>
          ) : jobs.length > 0 ? (
            <JobList>
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} reasons={matchReasons(job, me)} />
              ))}
            </JobList>
          ) : !error ? (
            <EmptyState
              title="No open roles right now"
              description="New roles are published here as employers confirm them. Set a job alert and we will tell you when one matches."
              action={
                <Button asChild variant="outline">
                  <Link href="/dashboard/jobs">Set a job alert</Link>
                </Button>
              }
            />
          ) : null}
          {jobs.length > 0 ? (
            <p className="mt-3 text-[12.5px] leading-relaxed text-dash-muted-strong">
              Ordered by the sectors and shifts in your profile, the roles you have opened and how recently a role was posted. Roles you
              have applied to are left out.
            </p>
          ) : null}
        </section>

        <aside className="flex flex-col gap-6">
          <Panel title="Your applications" actions={<InlineLink href="/dashboard/applications" className="text-[13px]">View all</InlineLink>} flush>
            {applications.isLoading ? (
              <SkeletonRows rows={3} label="Loading applications" />
            ) : open.length === 0 ? (
              <p className="px-5 py-5 text-[14px] leading-relaxed text-dash-muted-strong">
                You have not applied yet. When you do, each application&apos;s status shows here.
              </p>
            ) : (
              <ul className="divide-y divide-dash-border">
                {open.map((application) => (
                  <li key={application.id}>
                    <Link
                      href={`/dashboard/applications/${application.id}`}
                      className="flex flex-col gap-1.5 px-5 py-3.5 transition-colors hover:bg-dash-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-champagne-ink"
                    >
                      <span className="text-[14px] font-semibold leading-snug text-dash-text">{application.job.title}</span>
                      <span className="flex items-center justify-between gap-3">
                        <span className="truncate text-[13px] text-dash-muted-strong">{application.job.companyName}</span>
                        <StatusBadge status={application.status} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Your profile" actions={<InlineLink href="/dashboard/profile" className="text-[13px]">Edit</InlineLink>}>
            <p className="text-[15px] font-semibold text-dash-text">{me.profile?.displayName || me.email}</p>
            {me.profile?.headline ? <p className="mt-1 text-[13px] leading-relaxed text-dash-muted-strong">{me.profile.headline}</p> : null}
            <div className="mt-3">
              <Facts
                items={[
                  { label: "Lives in", value: [me.profile?.city, knownCountry(me.profile?.country)].filter(Boolean).join(", ") || "Not set" },
                  { label: "Sectors", value: sectors.length > 0 ? sectors.map(shortSector).join(", ") : "Not set" },
                  { label: "Shifts", value: shifts.length > 0 ? shifts.map((shift) => SHIFT_LABEL[shift] ?? shift).join(", ") : "Not set" },
                  { label: "Languages", value: me.profile?.languages?.length ? me.profile.languages.join(", ") : "Not set" },
                ]}
              />
            </div>
          </Panel>
        </aside>
      </div>
    </Page>
  );
}

function missing(phone: string | null | undefined, sectors: number, shifts: number) {
  const parts = [!phone ? "a phone number" : null, sectors === 0 ? "the sectors you want to work in" : null, shifts === 0 ? "the shifts you can work" : null].filter(
    Boolean,
  ) as string[];
  if (parts.length <= 1) return parts[0] ?? "some details";
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/** "Hospitality & Hotels" reads as "Hospitality" where space is tight. */
function shortSector(sector: string) {
  return sector.split(" & ")[0];
}

/** New accounts used to default to "US"; treat that as unset. */
function knownCountry(country: string | null | undefined) {
  return country && country !== "US" ? country : null;
}
