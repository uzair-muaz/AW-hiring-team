"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CircleAlert, Lock, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { AuthField, PasswordStrength } from "@/components/auth-fields";
import { GoogleMark, auth } from "@/components/auth-frame";
import { ApiError, apiFetch } from "@/lib/api/fetcher";
import { leaveTo } from "@/lib/auth/boundary";
import { registerSchema } from "@/lib/forms/schemas";

type RegisterValues = z.infer<typeof registerSchema>;

/** The registration form. `google` says whether Google sign-in is configured on this server. */
export function RegisterForm({ google }: { google: boolean }) {
  const [error, setError] = useState<string | null>(null);
  // The account exists, and the portal is loading as a new page.
  const [leaving, setLeaving] = useState(false);
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: "", email: "", password: "" },
    mode: "onTouched",
  });
  const { errors } = form.formState;
  const busy = form.formState.isSubmitting || leaving;
  const password = useWatch({ control: form.control, name: "password" });

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(values),
      });
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        form.setError("email", { message: "An account with this email already exists. Sign in instead." });
        form.setFocus("email");
        return;
      }
      setError(cause instanceof Error && cause.message ? cause.message : "We could not create your account. Try again.");
      return;
    }
    // Empty the form first, so no copy of this page that the browser keeps holds the password.
    setLeaving(true);
    form.reset();
    leaveTo("/dashboard/profile?welcome=1");
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      {error ? (
        <p role="alert" className={auth.error}>
          <CircleAlert size={17} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-dash-danger" />
          <span>{error}</span>
        </p>
      ) : null}
      {google ? (
        <>
          <a href="/api/auth/google?next=/dashboard/profile" className={auth.google}>
            <GoogleMark />
            Continue with Google
          </a>
          <p className={auth.divider}>or</p>
        </>
      ) : (
        <div className="h-3" aria-hidden="true" />
      )}
      <AuthField
        label="Full name"
        icon={UserRound}
        autoComplete="name"
        placeholder="As it appears on your passport"
        error={errors.displayName?.message}
        {...form.register("displayName")}
      />
      <AuthField
        label="Email"
        icon={Mail}
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="name@example.com"
        error={errors.email?.message}
        {...form.register("email")}
      />
      <AuthField
        label="Password"
        icon={Lock}
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        error={errors.password?.message}
        hint={<PasswordStrength value={password ?? ""} />}
        {...form.register("password")}
      />
      <button type="submit" disabled={busy} className={auth.submit}>
        {busy ? "Creating your account…" : "Create account"}
        {busy ? null : (
          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
        )}
      </button>
      <p className={auth.note}>
        By creating an account you agree to the{" "}
        <Link href="/terms" className="font-semibold text-dash-text underline underline-offset-[3px]">
          Terms
        </Link>{" "}
        and the{" "}
        <Link href="/privacy" className="font-semibold text-dash-text underline underline-offset-[3px]">
          Privacy Policy
        </Link>
        . Registering lets you apply for roles. Employers make the selection, and no stage guarantees a job offer or a visa.
      </p>
    </form>
  );
}
