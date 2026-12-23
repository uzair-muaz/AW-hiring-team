"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CircleAlert, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { AuthField } from "@/components/auth-fields";
import { GoogleMark, auth } from "@/components/auth-frame";
import { apiFetch } from "@/lib/api/fetcher";
import { leaveTo } from "@/lib/auth/boundary";
import { safeNext } from "@/lib/auth/next-path";
import { loginSchema } from "@/lib/forms/schemas";
import { contact } from "@/lib/site";

type LoginValues = z.infer<typeof loginSchema>;

/** The sign-in form. `google` and `reset` say whether Google sign-in and reset emails are configured on this server. */
export function LoginForm({ google, reset }: { google: boolean; reset: boolean }) {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [error, setError] = useState<string | null>(googleError(params.get("error")));
  // Signed in, and the portal is loading as a new page.
  const [leaving, setLeaving] = useState(false);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });
  const { errors } = form.formState;
  const busy = form.formState.isSubmitting || leaving;

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: values.email, password: values.password }),
      });
    } catch (cause) {
      setError(cause instanceof Error && cause.message ? cause.message : "We could not sign you in. Try again.");
      form.setFocus("password");
      return;
    }
    // Empty the form first, so no copy of this page that the browser keeps holds the password.
    setLeaving(true);
    form.reset();
    leaveTo(next);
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
          <a href={`/api/auth/google?next=${encodeURIComponent(next)}`} className={auth.google}>
            <GoogleMark />
            Continue with Google
          </a>
          <p className={auth.divider}>or</p>
        </>
      ) : (
        <div className="h-3" aria-hidden="true" />
      )}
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
        autoComplete="current-password"
        placeholder="Your password"
        error={errors.password?.message}
        {...form.register("password")}
      />
      <button type="submit" disabled={busy} className={auth.submit}>
        {busy ? "Signing in…" : "Sign in"}
        {busy ? null : (
          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
        )}
      </button>
      <p className={auth.note}>
        {reset ? (
          <Link href="/forgot-password" className="font-semibold text-dash-text underline underline-offset-[3px]">
            Forgot your password?
          </Link>
        ) : (
          <>
            Forgotten your password? Write to{" "}
            <a href={`mailto:${contact.email}?subject=Password%20reset`} className="font-semibold text-dash-text underline underline-offset-[3px]">
              {contact.email}
            </a>{" "}
            from the address you registered with and we will reset it.
          </>
        )}
      </p>
      <p className={auth.note}>Recruiters use this page too. Their accounts are set up by the agency, not through registration.</p>
    </form>
  );
}

function googleError(code: string | null) {
  if (code === "google_unconfigured") return "Google sign-in is not available yet. Use your email and password.";
  if (code === "google_denied") return "Google sign-in was cancelled.";
  if (code === "google_unverified") return "Google did not confirm that email address.";
  if (code === "google_failed") return "Google sign-in failed. Try again.";
  return null;
}
