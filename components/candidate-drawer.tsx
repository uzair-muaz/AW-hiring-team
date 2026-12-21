"use client";

import { Avatar, Facts, StatusBadge, Tag } from "@/components/portal";
import { SideDrawer } from "@/components/side-drawer";
import { APPLICATION_STATUS_LABEL, APPLICATION_STATUS_ORDER } from "@/lib/application-status";
import { apiFetch } from "@/lib/api/fetcher";
import { SHIFT_LABEL } from "@/lib/forms/schemas";
import { formatAgo, formatDate } from "@/lib/format";
import { useRecruiterNotes, type AdminApplication } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import type { ApplicationStatus } from "@/lib/types/api";
import { Button, Select, TextArea } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

const STAGES = APPLICATION_STATUS_ORDER.filter((status) => status !== "withdrawn");

/**
 * Everything a recruiter needs on one applicant: contact details, answers, the stage and private notes.
 * Used by the pipeline board and the applications list.
 */
export function CandidateDrawer({
  application,
  onClose,
  onMove,
}: {
  application: AdminApplication | null;
  onClose: () => void;
  onMove: (id: string, status: ApplicationStatus) => Promise<void>;
}) {
  const qc = useQueryClient();
  const notes = useRecruiterNotes(application?.id);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addNote() {
    const body = draft.trim();
    if (!body || !application) return;
    setSaving(true);
    setError(null);
    try {
      await apiFetch(`/api/applications/${application.id}/notes`, { method: "POST", body: JSON.stringify({ body }) });
      setDraft("");
      await qc.invalidateQueries({ queryKey: [...queryKeys.admin.all, "notes", application.id] });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the note.");
    } finally {
      setSaving(false);
    }
  }

  const name = application?.applicantName ?? application?.applicantEmail ?? "";
  const home = [application?.city, application?.country && application.country !== "US" ? application.country : null].filter(Boolean).join(", ");

  return (
    <SideDrawer
      open={application !== null}
      title={name}
      description={application ? `Applied for ${application.jobTitle} on ${formatDate(application.createdAt)}` : undefined}
      onClose={onClose}
      size="lg"
    >
      {application ? (
        <div className="flex flex-col gap-7">
          <div className="flex items-start gap-4">
            <Avatar name={name} size={48} />
            <div className="min-w-0 flex-1">
              {application.headline ? <p className="text-[14px] leading-relaxed text-dash-text">{application.headline}</p> : null}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusBadge status={application.status} />
                <span className="text-[12.5px] text-dash-muted-strong">Updated {formatAgo(application.updatedAt)}</span>
              </div>
            </div>
          </div>

          <Block title="Stage">
            {application.status === "withdrawn" ? (
              <p className="text-[14px] text-dash-muted-strong">The candidate withdrew this application.</p>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-[220px]">
                  <Select.Root
                    value={application.status}
                    disabled={moving}
                    onValueChange={async (value) => {
                      setMoving(true);
                      setError(null);
                      try {
                        await onMove(application.id, value as ApplicationStatus);
                      } catch (cause) {
                        setError(cause instanceof Error ? cause.message : "Could not move the application.");
                      } finally {
                        setMoving(false);
                      }
                    }}
                  >
                    <Select.Trigger aria-label="Stage" />
                    <Select.Content>
                      {STAGES.map((stage) => (
                        <Select.Item key={stage} value={stage}>
                          {APPLICATION_STATUS_LABEL[stage]}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Root>
                </div>
                <p className="text-[12.5px] leading-snug text-dash-muted-strong">The candidate is told in their inbox when the stage changes.</p>
              </div>
            )}
          </Block>

          <Block title="Contact and background">
            <Facts
              items={[
                { label: "Email", value: <a className="underline underline-offset-[3px]" href={`mailto:${application.applicantEmail}`}>{application.applicantEmail}</a> },
                application.phone ? { label: "Phone", value: application.phone } : null,
                { label: "Lives in", value: application.neighborhood || home || "Not given" },
                home && application.neighborhood ? { label: "Country", value: application.country && application.country !== "US" ? application.country : "Not given" } : null,
                { label: "Experience", value: application.yearsExperience == null ? "Not given" : application.yearsExperience === 0 ? "No paid experience yet" : `${application.yearsExperience} ${application.yearsExperience === 1 ? "year" : "years"}` },
                { label: "Languages", value: application.languages.length > 0 ? application.languages.join(", ") : "Not given" },
                { label: "Can work", value: application.shifts.length > 0 ? application.shifts.map((shift) => SHIFT_LABEL[shift] ?? shift).join(", ") : "Not given" },
              ]}
            />
            {application.skills.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {application.skills.map((skill) => (
                  <Tag key={skill}>{skill}</Tag>
                ))}
              </div>
            ) : null}
          </Block>

          {application.coverNote ? (
            <Block title="Note from the candidate">
              <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-dash-text">{application.coverNote}</p>
            </Block>
          ) : null}

          {application.answers.length > 0 ? (
            <Block title="Screening answers">
              <dl className="flex flex-col gap-3">
                {application.answers.map((item) => (
                  <div key={item.prompt}>
                    <dt className="text-[13px] text-dash-muted-strong">{item.prompt}</dt>
                    <dd className="mt-0.5 text-[14px] font-medium text-dash-text">{item.answer}</dd>
                  </div>
                ))}
              </dl>
            </Block>
          ) : null}

          <Block title="Recruiter notes" aside="Only the recruitment team sees these">
            {notes.isLoading ? (
              <p className="text-[13px] text-dash-muted-strong">Loading notes…</p>
            ) : (notes.data?.notes ?? []).length === 0 ? (
              <p className="text-[13px] text-dash-muted-strong">No notes yet.</p>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {notes.data?.notes.map((note) => (
                  <li key={note.id} className="rounded-[4px] border border-dash-border bg-dash-wash px-3.5 py-2.5">
                    <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-dash-text">{note.body}</p>
                    <p className="mt-1 text-[12px] text-dash-muted">{formatDate(note.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 flex flex-col gap-2">
              <TextArea
                rows={3}
                aria-label="Add a note"
                placeholder="Add a note for the team"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <div className="flex items-center justify-between gap-3">
                <span role="alert" className="text-[13px] font-medium text-dash-danger">
                  {error}
                </span>
                <Button variant="soft" onClick={addNote} disabled={saving || draft.trim() === ""}>
                  {saving ? "Saving…" : "Add note"}
                </Button>
              </div>
            </div>
          </Block>

          <Link
            href={`/dashboard/applications/${application.id}`}
            className="self-start text-[13px] font-semibold text-champagne-ink underline underline-offset-[3px] hover:text-dash-text"
          >
            See the timeline the candidate sees
          </Link>
        </div>
      ) : null}
    </SideDrawer>
  );
}

function Block({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-2.5 flex items-baseline justify-between gap-3 border-b border-dash-border pb-2">
        <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-dash-muted-strong">{title}</h3>
        {aside ? <span className="text-[12px] text-dash-muted">{aside}</span> : null}
      </div>
      {children}
    </section>
  );
}
