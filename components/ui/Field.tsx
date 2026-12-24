"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

const control = (error?: string) =>
  cn(
    "mt-2 block min-h-[52px] w-full border bg-white px-4 text-[16px] text-midnight transition-colors duration-200 placeholder:text-midnight/55 focus:outline-2 focus:outline-offset-0 sm:text-[15px]",
    error ? "border-dash-danger focus:outline-dash-danger" : "border-midnight/45 hover:border-midnight focus:border-midnight focus:outline-midnight",
  );

/** A labelled control on the porcelain ground, for the forms of the public site. */
export function Field({
  label,
  optional,
  error,
  className,
  children,
}: {
  label: string;
  optional?: boolean;
  error?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid": true | undefined; "aria-describedby": string | undefined; className: string }) => React.ReactNode;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[14px] font-semibold">
        {label}
        {optional ? <span className="font-normal text-midnight/70"> (optional)</span> : null}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined, className: control(error) })}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13.5px] font-medium text-dash-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
