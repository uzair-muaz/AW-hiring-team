"use client";

import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";

type InputProps = Omit<React.ComponentProps<"input">, "className">;

/** A labelled field with a leading icon, its error under it, and a show/hide switch on passwords. */
export function AuthField({
  label,
  icon: Icon,
  error,
  hint,
  type = "text",
  ...input
}: InputProps & { label: string; icon: LucideIcon; error?: string; hint?: React.ReactNode }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="mt-4">
      <label htmlFor={id} className="block text-[13px] font-semibold text-dash-text">
        {label}
      </label>
      <div className="relative mt-1.5">
        <Icon
          size={17}
          strokeWidth={1.6}
          aria-hidden="true"
          className={cn("pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2", error ? "text-dash-danger" : "text-dash-muted")}
        />
        <input
          id={id}
          type={isPassword && shown ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "block min-h-12 w-full rounded-[4px] border bg-dash-surface pl-10 text-[16px] text-dash-text transition-[border-color,box-shadow] placeholder:text-dash-muted focus:outline-none sm:text-[15px]",
            isPassword ? "pr-12" : "pr-3.5",
            error
              ? "border-dash-danger focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-dash-danger)_18%,transparent)]"
              : "border-dash-field hover:border-dash-text focus:border-dash-text focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-champagne)_45%,transparent)]",
          )}
          {...input}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShown((value) => !value)}
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            className="absolute right-1 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-[4px] text-dash-muted-strong transition-colors hover:text-dash-text focus-visible:outline-2 focus-visible:outline-champagne-ink"
          >
            {shown ? <EyeOff size={17} strokeWidth={1.6} aria-hidden="true" /> : <Eye size={17} strokeWidth={1.6} aria-hidden="true" />}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] font-medium text-dash-danger">
          {error}
        </p>
      ) : hint ? (
        <div id={`${id}-hint`} className="mt-1.5 text-[12.5px] leading-snug text-dash-muted-strong">
          {hint}
        </div>
      ) : null}
    </div>
  );
}

/** How strong a new password looks, from its length and the mix of characters in it. */
export function passwordStrength(value: string): 0 | 1 | 2 | 3 {
  if (value.length < 8) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((kind) => kind.test(value)).length;
  if (value.length >= 12 && kinds >= 3) return 3;
  if (value.length >= 10 && kinds >= 2) return 2;
  return kinds >= 2 ? 2 : 1;
}

const STRENGTH = [
  { label: "At least 8 characters.", tone: "bg-dash-border" },
  { label: "Weak: add numbers or more characters.", tone: "bg-dash-danger" },
  { label: "Good.", tone: "bg-champagne" },
  { label: "Strong.", tone: "bg-dash-success" },
] as const;

export function PasswordStrength({ value }: { value: string }) {
  const level = passwordStrength(value);
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="flex w-24 shrink-0 gap-1">
        {[1, 2, 3].map((step) => (
          <span key={step} className={cn("h-1 flex-1 rounded-full transition-colors", level >= step ? STRENGTH[level].tone : "bg-dash-border")} />
        ))}
      </span>
      <span aria-live="polite">{value ? STRENGTH[level].label : STRENGTH[0].label}</span>
    </div>
  );
}
