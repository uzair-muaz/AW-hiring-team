"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { AuthField } from "@/components/auth-fields";
import { auth } from "@/components/auth-frame";
import { apiFetch } from "@/lib/api/fetcher";
import { forgotPasswordSchema } from "@/lib/forms/schemas";
import { contact } from "@/lib/site";

/** Where email is not set up on this server, a person resets the password. */
export function WriteToUs() {
  return (
    <p className="mt-7 text-[15px] leading-relaxed text-dash-text">
      Write to{" "}
      <a href={`mailto:${contact.email}?subject=Password%20reset`} className={auth.link}>
        {contact.email}
      </a>{" "}
      from the address you registered with, and we will reset it for you.
    </p>
  );
}

export function ForgotForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof forgotPasswordSchema>>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" }, mode: "onTouched" });
  const busy = form.formState.isSubmitting;

  if (sentTo) {
    return (
      <div role="status" className="mt-7 border-t border-dash-border pt-6 text-[15px] leading-relaxed text-dash-text">
        <p className="font-semibold">Check your email.</p>
        <p className="mt-2 text-dash-muted-strong">
          If {sentTo} has an account, a link to set a new password is on its way. It works once, for 30 minutes. Look in the spam folder too.
        </p>
        <button type="button" onClick={() => setSentTo(null)} className={`${auth.link} mt-5 min-h-11 cursor-pointer`}>
          Use another address
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        setError(null);
        try {
          await apiFetch("/api/auth/forgot-password", { method: "POST", body: JSON.stringify(values) });
          setSentTo(values.email);
        } catch (cause) {
          setError(cause instanceof Error && cause.message ? cause.message : "We could not send the link. Try again.");
        }
      })}
    >
      {error ? (
        <p role="alert" className={auth.error}>
          <CircleAlert size={17} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-dash-danger" />
          <span>{error}</span>
        </p>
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
        placeholder="The address you registered with"
        error={form.formState.errors.email?.message}
        {...form.register("email")}
      />
      <button type="submit" disabled={busy} className={auth.submit}>
        {busy ? "Sending…" : "Send me a link"}
      </button>
    </form>
  );
}
