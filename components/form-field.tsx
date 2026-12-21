"use client";

import { cn } from "@/lib/cn";

/** One labelled control. The label wraps the control, so clicking it focuses the field. */
export function FormField({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-[13px] font-semibold text-dash-text">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="text-[13px] font-medium text-dash-danger">
          {error}
        </span>
      ) : hint ? (
        <span className="text-[12.5px] leading-snug text-dash-muted-strong">{hint}</span>
      ) : null}
    </label>
  );
}

/** A labelled group of controls: a row of chips or checkboxes. */
export function FieldGroup({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("flex min-w-0 flex-col gap-2", className)}>
      <legend className="mb-2 text-[13px] font-semibold text-dash-text">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
      {error ? (
        <span role="alert" className="text-[13px] font-medium text-dash-danger">
          {error}
        </span>
      ) : hint ? (
        <span className="text-[12.5px] leading-snug text-dash-muted-strong">{hint}</span>
      ) : null}
    </fieldset>
  );
}

/** Sections of a long form: a heading on the left, the fields on the right. */
export function FormSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-x-10 gap-y-4 border-b border-dash-border py-6 first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-[220px_minmax(0,1fr)]">
      <div>
        <h2 className="text-[14px] font-semibold text-dash-text">{title}</h2>
        {description ? <p className="mt-1 text-[13px] leading-relaxed text-dash-muted-strong">{description}</p> : null}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}
