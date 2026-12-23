import { ArrowLeft, Check, CircleAlert, CircleCheck, Info, type LucideIcon } from "lucide-react";
import Image from "next/image";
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
  // On a phone the heading scrolls away with the page. From a tablet up it is a white band that stays
  // at the top of the content column while the page under it scrolls.
  return (
    <header className="relative isolate z-20 mb-6 pb-4 pt-5 before:absolute before:inset-y-0 before:-inset-x-[100vw] before:-z-10 before:border-b before:border-dash-border before:bg-dash-surface md:sticky md:top-0 md:mb-7 md:pb-5 md:pt-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
        <div className="min-w-0">
          {back ? (
            <Link
              href={back.href}
              className="mb-1.5 inline-flex min-h-6 items-center gap-1.5 text-[13px] font-medium text-dash-muted-strong transition-colors hover:text-dash-text"
            >
              <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
              {back.label}
            </Link>
          ) : null}
          <h1 className="font-display text-[30px] font-medium leading-[1.1] tracking-[-0.01em] text-dash-text md:text-[34px]">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 max-w-[72ch] text-[13.5px] leading-relaxed text-dash-muted-strong">{description}</p>
          ) : null}
          {children}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}

/**
 * The heading band while a page waits for the data its heading is made of: the same band, the way
 * back, and bars where the title and its line of detail will be, so nothing jumps when they arrive.
 * `label` is the page's name for a screen reader. Whatever is already known (the title, the
 * description, the buttons) is passed in and shown as it is.
 */
export function PageHeaderSkeleton({
  label,
  title,
  back,
  description,
  lines = 1,
  detail,
  actions,
  buttons,
}: {
  label: string;
  title?: string;
  back?: { href: string; label: string };
  description?: React.ReactNode;
  /** How many lines the description will take, when it is not known yet. */
  lines?: 1 | 2;
  /** The page will show a row of tags under its heading. */
  detail?: boolean;
  actions?: React.ReactNode;
  /** How many buttons the heading will carry, when they are not known yet. */
  buttons?: number;
}) {
  // Fixed widths, not percentages: beside the buttons this column is only as wide as what is in it.
  const bar = "rounded-sm bg-dash-active motion-safe:animate-[portal-pulse_1.6s_ease-in-out_infinite]";
  return (
    <PageHeader
      back={back}
      actions={
        actions ??
        (buttons
          ? Array.from({ length: buttons }, (_, index) => <span key={index} aria-hidden="true" className={cn(bar, "block h-8 w-[118px]")} />)
          : undefined)
      }
      title={
        title ?? (
          <>
            <span className="sr-only">{label}</span>
            <span aria-hidden="true" className={cn(bar, "block h-[33px] w-[260px] max-w-full md:h-[37px] md:w-[340px]")} />
          </>
        )
      }
      description={
        description ??
        Array.from({ length: lines }, (_, index) => (
          // A line of its own, as tall as a line of the text it stands for.
          <span key={index} aria-hidden="true" className="block">
            <span className={cn(bar, "inline-block h-3.5 align-middle", index === 0 ? "w-[200px] md:w-[260px]" : "w-[140px] md:w-[180px]")} />
          </span>
        ))
      }
    >
      {detail ? <div aria-hidden="true" className={cn(bar, "mt-3 h-[22px] w-[230px] max-w-full md:w-[300px]")} /> : null}
    </PageHeader>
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

const NOTICE: Record<"info" | "success" | "danger" | "accent", { box: string; icon: string; Icon: LucideIcon }> = {
  info: {
    box: "border-[color-mix(in_srgb,var(--color-dash-info)_26%,white)] bg-[color-mix(in_srgb,var(--color-dash-info)_6%,white)]",
    icon: "text-dash-info",
    Icon: Info,
  },
  success: {
    box: "border-[color-mix(in_srgb,var(--color-dash-success)_28%,white)] bg-[color-mix(in_srgb,var(--color-dash-success)_7%,white)]",
    icon: "text-dash-success",
    Icon: CircleCheck,
  },
  danger: {
    box: "border-[color-mix(in_srgb,var(--color-dash-danger)_30%,white)] bg-[color-mix(in_srgb,var(--color-dash-danger)_6%,white)]",
    icon: "text-dash-danger",
    Icon: CircleAlert,
  },
  accent: {
    box: "border-[color-mix(in_srgb,var(--color-champagne)_62%,white)] bg-[color-mix(in_srgb,var(--color-champagne)_13%,white)]",
    icon: "text-champagne-ink",
    Icon: Info,
  },
};

/** A message about the page: something worked, something failed, something the person should know. */
export function Notice({ tone = "info", children, className }: { tone?: "info" | "success" | "danger" | "accent"; children: React.ReactNode; className?: string }) {
  const { box, icon, Icon } = NOTICE[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-[5px] border px-4 py-3 text-[14px] leading-relaxed text-dash-text", box, className)}
    >
      <Icon size={17} strokeWidth={1.75} aria-hidden="true" className={cn("mt-[3px] shrink-0", icon)} />
      <div className="min-w-0 flex-1">{children}</div>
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

/** A person: their photo when they have added one, their initials otherwise. */
export function Avatar({ name, size = 36, src }: { name: string | null | undefined; size?: number; src?: string | null }) {
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        unoptimized
        style={{ width: size, height: size }}
        className="shrink-0 rounded-full bg-dash-active object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-dash-active font-semibold tracking-[0.02em] text-dash-text"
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

/**
 * Shared table styling: applications, the recruiter's job list. Wrap the table in <Panel flush>, give
 * it data-stack="narrow" or "wide", and mark the cells as portal.css describes ("Tables that restack"):
 * when the panel is too narrow for the columns, each row becomes a block instead of scrolling sideways.
 */
export const table = {
  wrap: "pt-wrap",
  root: "pt w-full min-w-[640px] border-collapse text-left text-[14px]",
  th: "whitespace-nowrap border-b border-dash-border bg-dash-wash px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-dash-muted-strong",
  td: "border-b border-dash-border px-5 py-3.5 align-middle text-dash-text",
  row: "transition-colors hover:bg-dash-wash [&:last-child>td]:border-b-0",
} as const;
