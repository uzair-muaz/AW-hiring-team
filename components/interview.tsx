"use client";

import { ConfirmDrawer } from "@/components/confirm-drawer";
import { FormField } from "@/components/form-field";
import { Facts, Notice, Panel, Tag, type Tone } from "@/components/portal";
import { apiFetch } from "@/lib/api/fetcher";
import {
  INTERVIEW_FORMATS,
  INTERVIEW_FORMAT_LABEL,
  INTERVIEW_PLACE,
  INTERVIEW_RESPONSE_LABEL,
  gulfToIso,
  interviewReplySchema,
  interviewSchema,
  interviewTime,
  isoToGulf,
  type InterviewFormat,
  type InterviewResponse,
} from "@/lib/forms/interview";
import { isPast } from "@/lib/format";
import type { AdminApplication } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import type { Interview } from "@/lib/types/api";
import { Button, Select, TextArea, TextField } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

/** The colour of the candidate's answer, wherever it is shown as text. */
export const INTERVIEW_TONE: Record<InterviewResponse, string> = {
  pending: "text-dash-muted-strong",
  confirmed: "text-dash-success",
  change_requested: "text-dash-danger",
};
const RESPONSE_TAG: Record<InterviewResponse, Tone> = { pending: "neutral", confirmed: "success", change_requested: "danger" };

const message = (cause: unknown, fallback: string) => (cause instanceof Error && cause.message ? cause.message : fallback);

/** A web address becomes a link; a phone number or a street address stays text. */
function Place({ value }: { value: string }) {
  if (!/^https?:\/\/\S+$/i.test(value)) return <span className="whitespace-pre-line break-words">{value}</span>;
  return (
    <a href={value} target="_blank" rel="noreferrer" className="break-all font-semibold text-champagne-ink underline underline-offset-[3px] hover:text-dash-text">
      {value}
    </a>
  );
}

const placeLabel = (format: InterviewFormat) => ({ video: "Link", phone: "We call from", in_person: "Address" })[format];

/** For recruiters, in the candidate's drawer: arrange the interview, change it or cancel it. Times are typed in Gulf time. */
export function InterviewEditor({ application }: { application: AdminApplication }) {
  const qc = useQueryClient();
  const { interview } = application;
  const start = interview ? isoToGulf(interview.startsAt) : { date: "", time: "" };
  const [editing, setEditing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ field?: string; text: string } | null>(null);
  const [date, setDate] = useState(start.date);
  const [time, setTime] = useState(start.time);
  const [format, setFormat] = useState<InterviewFormat>(interview?.format ?? "video");
  const [place, setPlace] = useState(interview?.place ?? "");
  const [details, setDetails] = useState(interview?.details ?? "");

  async function send(method: "PUT" | "DELETE", body?: unknown) {
    setBusy(true);
    setError(null);
    try {
      await apiFetch(`/api/applications/${application.id}/interview`, { method, body: body ? JSON.stringify(body) : undefined });
      await qc.invalidateQueries({ queryKey: queryKeys.admin.all });
      setEditing(false);
      setCancelling(false);
    } catch (cause) {
      setError({ text: message(cause, "The interview could not be saved. Try again.") });
    } finally {
      setBusy(false);
    }
  }

  function save() {
    const parsed = interviewSchema.safeParse({ startsAt: gulfToIso(date, time), format, place, details });
    if (parsed.success) return send("PUT", parsed.data);
    const issue = parsed.error.issues[0];
    setError({ field: String(issue.path[0]), text: issue.message });
  }

  if (!editing) {
    const when = interview ? interviewTime(interview.startsAt, "recruiter") : null;
    return (
      <div className="flex flex-col gap-3">
        {interview && when ? (
          <>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-[15px] font-semibold tabular-nums text-dash-text">
                {when.day}, {when.time}
              </p>
              <Tag tone={RESPONSE_TAG[interview.response]}>{INTERVIEW_RESPONSE_LABEL[interview.response]}</Tag>
            </div>
            <Facts
              items={[
                { label: "In East Africa", value: when.other },
                { label: "Format", value: INTERVIEW_FORMAT_LABEL[interview.format] },
                interview.place ? { label: placeLabel(interview.format), value: <Place value={interview.place} /> } : null,
              ]}
            />
            {interview.responseNote ? <Notice tone="danger">{interview.responseNote}</Notice> : null}
          </>
        ) : (
          <p className="text-[13px] leading-relaxed text-dash-muted-strong">
            No interview arranged. Saving one moves the candidate to the interview stage and tells them in their inbox.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant={interview ? "outline" : "soft"} onClick={() => setEditing(true)}>
            {interview ? "Change" : "Arrange an interview"}
          </Button>
          {interview ? (
            <Button variant="outline" color="red" onClick={() => setCancelling(true)}>
              Cancel interview
            </Button>
          ) : null}
        </div>
        <ConfirmDrawer
          open={cancelling}
          title="Cancel this interview?"
          description="The candidate is told in their inbox. The application stays at the interview stage."
          confirmLabel="Cancel interview"
          pending={busy}
          error={error?.text}
          onCancel={() => {
            setCancelling(false);
            setError(null);
          }}
          onConfirm={() => send("DELETE")}
        />
      </div>
    );
  }

  const gulf = gulfToIso(date, time);
  return (
    <div className="flex flex-col gap-4 rounded-[5px] border border-dash-border bg-dash-wash p-3.5">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Date" error={error?.field === "startsAt" ? error.text : undefined}>
          <TextField.Root type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </FormField>
        <FormField label="Time in Dubai" hint={gulf ? `The candidate sees ${interviewTime(gulf, "candidate").time}.` : "The candidate sees Nairobi and Dubai time."}>
          <TextField.Root type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        </FormField>
        <FormField label="Format">
          <Select.Root value={format} onValueChange={(value: InterviewFormat) => setFormat(value)}>
            <Select.Trigger />
            <Select.Content>
              {INTERVIEW_FORMATS.map((item) => (
                <Select.Item key={item} value={item}>
                  {INTERVIEW_FORMAT_LABEL[item]}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </FormField>
        <FormField label={INTERVIEW_PLACE[format].label} hint="Leave empty if it is not known yet." error={error?.field === "place" ? error.text : undefined}>
          <TextField.Root value={place} maxLength={500} placeholder={INTERVIEW_PLACE[format].placeholder} onChange={(event) => setPlace(event.target.value)} />
        </FormField>
      </div>
      <FormField label="Instructions for the candidate" hint="Optional. Who they will meet, how long it takes, what to have ready." error={error?.field === "details" ? error.text : undefined}>
        <TextArea rows={3} maxLength={2000} value={details} onChange={(event) => setDetails(event.target.value)} />
      </FormField>
      {error && !error.field ? <Notice tone="danger">{error.text}</Notice> : null}
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => {
            setEditing(false);
            setError(null);
          }}
        >
          Close
        </Button>
        <Button onClick={save} disabled={busy}>
          {busy ? "Saving…" : "Save and tell the candidate"}
        </Button>
      </div>
    </div>
  );
}

/** For the candidate, on the application's page: when, where, what to prepare, and the reply. */
export function InterviewPanel({ applicationId, interview, canReply }: { applicationId: string; interview: Interview; canReply: boolean }) {
  const qc = useQueryClient();
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const when = interviewTime(interview.startsAt, "candidate");
  const past = isPast(interview.startsAt);

  async function reply(response: "confirmed" | "change_requested") {
    const parsed = interviewReplySchema.safeParse({ response, note: response === "change_requested" ? note : undefined });
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setBusy(true);
    setError(null);
    try {
      await apiFetch(`/api/applications/${applicationId}/interview`, { method: "PATCH", body: JSON.stringify(parsed.data) });
      await qc.invalidateQueries({ queryKey: queryKeys.applications.all });
      setAsking(false);
      setNote("");
    } catch (cause) {
      setError(message(cause, "Your reply was not sent. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel title={canReply ? "Your interview" : "Interview"} actions={past ? <Tag>Time has passed</Tag> : <Tag tone={RESPONSE_TAG[interview.response]}>{INTERVIEW_RESPONSE_LABEL[interview.response]}</Tag>}>
      <p className="text-[20px] font-semibold leading-tight tabular-nums text-dash-text">
        {when.day}, {when.time}
      </p>
      <p className="mt-1 text-[14px] tabular-nums text-dash-muted-strong">{when.other}</p>
      <div className="mt-3">
        <Facts
          items={[
            { label: "Format", value: INTERVIEW_FORMAT_LABEL[interview.format] },
            {
              label: placeLabel(interview.format),
              value: interview.place ? <Place value={interview.place} /> : <span className="font-normal text-dash-muted-strong">We will add it here</span>,
            },
          ]}
        />
      </div>
      {interview.details ? <p className="mt-3 whitespace-pre-line break-words text-[14px] leading-relaxed text-dash-text">{interview.details}</p> : null}

      {canReply && !past ? (
        <div className="mt-4 border-t border-dash-border pt-4">
          {interview.response === "confirmed" && !asking ? <p className="text-[14px] text-dash-text">You told us you will attend.</p> : null}
          {interview.response === "change_requested" && !asking ? (
            <p className="text-[14px] leading-relaxed text-dash-text">
              You asked for another time: “{interview.responseNote}”. A recruiter will answer here.
            </p>
          ) : null}
          {asking ? (
            <div className="flex flex-col gap-3">
              <FormField label="Which days and times suit you?" error={error ?? undefined}>
                <TextArea rows={3} maxLength={500} value={note} placeholder="For example: any day after 16:00 in Nairobi, or Saturday morning." onChange={(event) => setNote(event.target.value)} />
              </FormField>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => reply("change_requested")} disabled={busy}>
                  {busy ? "Sending…" : "Send"}
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    setAsking(false);
                    setError(null);
                  }}
                >
                  Back
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-2 first:mt-0">
              {interview.response !== "confirmed" ? (
                <Button onClick={() => reply("confirmed")} disabled={busy}>
                  {busy ? "Sending…" : "I will attend"}
                </Button>
              ) : null}
              <Button variant="outline" onClick={() => setAsking(true)} disabled={busy}>
                Ask for another time
              </Button>
              {error ? (
                <span role="alert" className="text-[13px] font-medium text-dash-danger">
                  {error}
                </span>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
      <p className="mt-4 text-[12.5px] leading-relaxed text-dash-muted-strong">An interview is free. Nobody may ask you to pay for one.</p>
    </Panel>
  );
}
