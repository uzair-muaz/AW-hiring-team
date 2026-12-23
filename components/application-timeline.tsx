import { Check } from "lucide-react";
import { APPLICATION_STATUS_LABEL } from "@/lib/application-status";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import type { ApplicationStatus } from "@/lib/types/api";

type Event = {
  id: string;
  status: ApplicationStatus;
  note: string | null;
  createdAt: string;
};

/** Every change to an application, newest first. */
export function ApplicationTimeline({ events }: { events: Event[] }) {
  const ordered = [...events].reverse();
  return (
    <ol>
      {ordered.map((event, index) => (
        <li key={event.id} className="relative flex gap-4 pb-6 last:pb-0">
          {index < ordered.length - 1 ? (
            <span aria-hidden="true" className="absolute bottom-0 left-[5px] top-[18px] w-px bg-dash-border" />
          ) : null}
          <span
            aria-hidden="true"
            className={cn(
              "relative mt-[5px] size-[11px] shrink-0 rounded-full border-2",
              index === 0 ? "border-champagne-ink bg-champagne" : "border-dash-line bg-dash-surface",
            )}
          />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-dash-text">
              {APPLICATION_STATUS_LABEL[event.status]}
              <span className="ml-2 text-[12.5px] font-normal text-dash-muted">{formatDate(event.createdAt)}</span>
            </p>
            {event.note ? <p className="mt-0.5 text-[14px] leading-relaxed text-dash-muted-strong">{event.note}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

const STAGES: ApplicationStatus[] = ["submitted", "under_review", "interview", "offered"];

/** The four stages an application moves through, with the current one marked. */
export function ApplicationStages({ status }: { status: ApplicationStatus }) {
  const reached = STAGES.indexOf(status);
  // In a narrow panel (a phone) the step's mark sits above its name, so no name is cut short.
  return (
    <div className="@container">
      <ol className="grid grid-cols-4 gap-2">
        {STAGES.map((stage, index) => {
          const done = reached > index;
          const current = reached === index;
          return (
            <li key={stage} aria-current={current ? "step" : undefined} className="min-w-0">
              <span
                aria-hidden="true"
                className={cn("block h-1 rounded-full", done || current ? "bg-champagne" : "bg-dash-border")}
              />
              <span className="mt-2.5 flex flex-col items-start gap-1.5 @md:flex-row @md:items-center">
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex size-[18px] shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                    done ? "bg-dash-text text-white" : current ? "bg-champagne text-midnight" : "bg-dash-bg text-dash-muted-strong",
                  )}
                >
                  {done ? <Check size={11} strokeWidth={3} /> : index + 1}
                </span>
                <span
                  className={cn(
                    "text-[12.5px] leading-tight @md:truncate @md:text-[13px]",
                    current ? "font-semibold text-dash-text" : done ? "font-medium text-dash-text" : "text-dash-muted-strong",
                  )}
                >
                  {stage === "offered" ? "Offer" : APPLICATION_STATUS_LABEL[stage]}
                  {done ? <span className="sr-only"> (done)</span> : null}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
