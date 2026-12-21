import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { APPLICATION_STATUS_LABEL } from "@/lib/application-status";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import type { ApplicationStatus, JobStatus } from "@/lib/types/api";

/*
 * The portal's building blocks. Every dashboard page is made from these, so headers, panels,
 * statuses and empty states look the same everywhere. Colours are the dash-* tokens in globals.css.
 */

/** The page's width and vertical rhythm. `narrow` is for a single form or a reading column. */
export function Page({ children, narrow, className }: { children: React.ReactNode; narrow?: boolean; className?: string }) {
  // A narrow page keeps the same left edge as every other page; only its column is shorter.
  return (
    <div className={cn("mx-auto w-full max-w-[1120px]", className)}>
      {narrow ? <div className="max-w-[820px]">{children}</div> : children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  back,
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {back ? (
          <Link
            href={back.href}
            className="mb-3 inline-flex min-h-6 items-center gap-1.5 text-[13px] font-medium text-dash-muted-strong transition-colors hover:text-dash-text"
          >
            <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            {back.label}
          </Link>
        ) : null}
        <h1 className="font-display text-[34px] font-medium leading-[1.08] tracking-[-0.01em] text-dash-text md:text-[40px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-[64ch] text-[14px] leading-relaxed text-dash-muted-strong">{description}</p>
        ) : null}
        {children}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  flush,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** No padding around the body: for tables and row lists that run edge to edge. */
  flush?: boolean;
}) {
  return (
    <section className={cn("overflow-hidden rounded-md border border-dash-border bg-dash-surface", className)}>
      {title ? (
        <div className="flex min-h-[52px] items-center justify-between gap-3 border-b border-dash-border px-5 py-3">
          <div className="min-w-0">
            <h2 className="text-[14px] font-semibold leading-snug text-dash-text">{title}</h2>
            {description ? <p className="mt-0.5 text-[13px] leading-snug text-dash-muted">{description}</p> : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={flush ? undefined : "p-5"}>{children}</div>
    </section>
  );
}

/** A heading for a group of content that is not inside a panel. */
export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-[15px] font-semibold text-dash-text">{children}</h2>
      {aside ? <div className="text-[13px] text-dash-muted-strong">{aside}</div> : null}
    </div>
  );
}

export type Tone = "neutral" | "accent" | "info" | "success" | "danger" | "warn" | "dark";

const TONE: Record<Tone, string> = {
  neutral: "bg-dash-bg text-dash-muted-strong",
  accent: "bg-[color-mix(in_srgb,var(--color-champagne)_24%,white)] text-champagne-ink",
  info: "bg-[color-mix(in_srgb,var(--color-dash-info)_10%,white)] text-dash-info",
  success: "bg-[color-mix(in_srgb,var(--color-dash-success)_10%,white)] text-dash-success",
  danger: "bg-[color-mix(in_srgb,var(--color-dash-danger)_9%,white)] text-dash-danger",
  warn: "bg-[color-mix(in_srgb,var(--color-dash-warn)_11%,white)] text-dash-warn",
  dark: "bg-dash-text text-white",
};

/** A small label. With `dot` it reads as a state; without, as a plain tag. */
export function Tag({ tone = "neutral", dot, children, className }: { tone?: Tone; dot?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 whitespace-nowrap rounded-[3px] px-2 text-[12px] font-semibold leading-none",
        TONE[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

export const APPLICATION_TONE: Record<ApplicationStatus, Tone> = {
  submitted: "neutral",
  under_review: "info",
  interview: "accent",
  offered: "success",
  rejected: "danger",
  withdrawn: "neutral",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <Tag tone={APPLICATION_TONE[status]} dot>
      {APPLICATION_STATUS_LABEL[status]}
    </Tag>
  );
}

const JOB_STATUS: Record<JobStatus, { label: string; tone: Tone }> = {
  published: { label: "Published", tone: "success" },
  draft: { label: "Draft", tone: "warn" },
  closed: { label: "Closed", tone: "neutral" },
  archived: { label: "Archived", tone: "neutral" },
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const { label, tone } = JOB_STATUS[status];
  return (
    <Tag tone={tone} dot>
      {label}
    </Tag>
  );
}

export function Notice({ tone = "info", children, className }: { tone?: "info" | "success" | "danger" | "accent"; children: React.ReactNode; className?: string }) {
  const edge = {
    info: "border-l-dash-info",
    success: "border-l-dash-success",
    danger: "border-l-dash-danger",
    accent: "border-l-champagne",
  }[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "rounded-[4px] border border-l-[3px] border-dash-border bg-dash-surface px-4 py-3 text-[14px] leading-relaxed text-dash-text",
        edge,
        className,
      )}
    >
      {children}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-1 rounded-md border border-dashed border-dash-line bg-dash-wash px-6 py-8">
      <p className="text-[15px] font-semibold text-dash-text">{title}</p>
      {description ? <p className="max-w-[56ch] text-[14px] leading-relaxed text-dash-muted-strong">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function Avatar({ name, size = 36, dark }: { name: string | null | undefined; size?: number; dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-[0.02em]",
        dark ? "bg-graphite text-porcelain" : "bg-dash-active text-dash-text",
      )}
    >
      {initials(name)}
    </span>
  );
}

/** Placeholder rows shown while a list loads. */
export function SkeletonRows({ rows = 4, label = "Loading" }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="divide-y divide-dash-border">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4 motion-safe:animate-[portal-pulse_1.6s_ease-in-out_infinite]">
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-2/5 rounded-sm bg-dash-active" />
            <div className="h-3 w-3/5 rounded-sm bg-dash-bg" />
          </div>
          <div className="h-3.5 w-24 rounded-sm bg-dash-bg" />
        </div>
      ))}
    </div>
  );
}

/** Label and value pairs: a job's terms, a candidate's details. */
export function Facts({ items, columns = 1 }: { items: Array<{ label: string; value: React.ReactNode } | null | false>; columns?: 1 | 2 }) {
  const rows = items.filter(Boolean) as Array<{ label: string; value: React.ReactNode }>;
  return (
    <dl className={cn("grid gap-x-6", columns === 2 ? "sm:grid-cols-2" : "")}>
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between gap-4 border-b border-dash-border py-2.5 last:border-b-0">
          <dt className="shrink-0 text-[13px] text-dash-muted-strong">{row.label}</dt>
          <dd className="text-right text-[14px] font-medium text-dash-text">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A checkbox drawn as a chip: shifts, sectors. */
export function CheckChip({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "inline-flex min-h-9 cursor-pointer select-none items-center gap-1.5 rounded-[4px] border px-3 text-[13px] font-medium transition-colors",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-champagne-ink",
        checked
          ? "border-dash-text bg-dash-text text-white"
          : "border-dash-line bg-dash-surface text-dash-text hover:border-dash-field",
      )}
    >
      <input type="checkbox" className="sr-only" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {checked ? <Check size={14} strokeWidth={2.25} aria-hidden="true" /> : null}
      {children}
    </label>
  );
}

/** Text link inside the portal. */
export function InlineLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "font-semibold text-champagne-ink underline decoration-[color-mix(in_srgb,var(--color-champagne-ink)_40%,transparent)] underline-offset-[3px] transition-colors hover:text-dash-text",
        className,
      )}
    >
      {children}
    </Link>
  );
}

/** Shared table styling: applications, the recruiter's job list. Wrap the table in <Panel flush>. */
export const table = {
  // `relative` keeps visually hidden header labels inside the scroller; without it they widen the page on phones.
  wrap: "relative overflow-x-auto",
  root: "w-full min-w-[640px] border-collapse text-left text-[14px]",
  th: "whitespace-nowrap border-b border-dash-border bg-dash-wash px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-dash-muted-strong",
  td: "border-b border-dash-border px-5 py-3.5 align-middle text-dash-text",
  row: "transition-colors hover:bg-dash-wash [&:last-child>td]:border-b-0",
} as const;
