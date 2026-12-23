"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Lock } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { AuthField, PasswordStrength } from "@/components/auth-fields";
import { auth } from "@/components/auth-frame";
import { apiFetch } from "@/lib/api/fetcher";
import { resetPasswordSchema } from "@/lib/forms/schemas";

export function ResetForm() {
  const token = useSearchParams().get("token");
  const [error, setError] = useState<string | null>(token ? null : "This link is incomplete. Open it again from the email, or ask for a new one.");
  const [done, setDone] = useState(false);
  const form = useForm<z.infer<typeof resetPasswordSchema>>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { newPassword: "", confirm: "" }, mode: "onTouched" });
  const { errors, isSubmitting } = form.formState;
  const password = useWatch({ control: form.control, name: "newPassword" });

  if (done) {
    return (
      <div role="status" className="mt-7 border-t border-dash-border pt-6">
        <p className="text-[15px] leading-relaxed text-dash-text">Your password is changed. Sign in with the new one.</p>
        {/* A full page load, so nothing typed here stays behind for the next person on this computer. */}
        <a href="/login" className={auth.submit}>
          Sign in
        </a>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        setError(null);
        try {
          await apiFetch("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ token, newPassword: values.newPassword }) });
          form.reset();
          setDone(true);
        } catch (cause) {
          setError(cause instanceof Error && cause.message ? cause.message : "The password was not changed. Try again.");
        }
      })}
    >
      {error ? (
        <p role="alert" className={auth.error}>
          <CircleAlert size={17} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-dash-danger" />
          <span>
            {error}{" "}
            <Link href="/forgot-password" className={auth.link}>
              Get a new link
            </Link>
          </span>
        </p>
      ) : (
        <div className="h-3" aria-hidden="true" />
      )}
      <AuthField
        label="New password"
        icon={Lock}
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        error={errors.newPassword?.message}
        hint={<PasswordStrength value={password ?? ""} />}
        {...form.register("newPassword")}
      />
      <AuthField label="Type it again" icon={Lock} type="password" autoComplete="new-password" placeholder="The same password" error={errors.confirm?.message} {...form.register("confirm")} />
      <button type="submit" disabled={isSubmitting || !token} className={auth.submit}>
        {isSubmitting ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
