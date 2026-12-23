"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, TextField } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { FormField, FormSection } from "@/components/form-field";
import { Panel } from "@/components/portal";
import { ApiError, apiFetch } from "@/lib/api/fetcher";
import { passwordChangeSchema } from "@/lib/forms/schemas";
import { queryKeys } from "@/lib/query-keys";
import type { UserMe } from "@/lib/types/api";

type Values = z.infer<typeof passwordChangeSchema>;

/** Change the password, or set a first one on an account that was created with Google. */
export function PasswordPanel({ signIn }: { signIn: UserMe["signIn"] }) {
  const qc = useQueryClient();
  const hasPassword = signIn !== "google";
  const [done, setDone] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirm: "" },
  });
  const { errors, isSubmitting } = form.formState;

  return (
    <form
      className="mt-6"
      noValidate
      onChange={() => setDone(false)}
      onSubmit={form.handleSubmit(async (values) => {
        if (hasPassword && !values.currentPassword) {
          form.setError("currentPassword", { message: "Enter your current password" });
          return;
        }
        try {
          await apiFetch("/api/auth/password", {
            method: "POST",
            body: JSON.stringify({ currentPassword: values.currentPassword || undefined, newPassword: values.newPassword }),
          });
          form.reset();
          setDone(true);
          await qc.invalidateQueries({ queryKey: queryKeys.auth.me() });
        } catch (cause) {
          const field = cause instanceof ApiError ? (cause.body as { field?: string } | undefined)?.field : undefined;
          const message = cause instanceof Error && cause.message ? cause.message : "The password could not be changed. Try again.";
          form.setError(field === "currentPassword" || field === "newPassword" ? field : "root", { message });
        }
      })}
    >
      <Panel>
        <FormSection
          title="Password"
          description={hasPassword ? "Change the password you sign in with." : "You sign in with Google. Add a password to sign in with your email as well."}
        >
          {hasPassword ? (
            <FormField label="Current password" error={errors.currentPassword?.message}>
              <TextField.Root type="password" autoComplete="current-password" placeholder="The password you sign in with now" {...form.register("currentPassword")} />
            </FormField>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="New password" hint="At least 8 characters." error={errors.newPassword?.message}>
              <TextField.Root type="password" autoComplete="new-password" placeholder="At least 8 characters" {...form.register("newPassword")} />
            </FormField>
            <FormField label="New password again" error={errors.confirm?.message}>
              <TextField.Root type="password" autoComplete="new-password" placeholder="Type it once more" {...form.register("confirm")} />
            </FormField>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <span aria-live="polite" className={errors.root ? "text-[13px] font-medium text-dash-danger" : "text-[13px] font-semibold text-dash-success"}>
              {errors.root?.message ?? (done ? "Password changed" : "")}
            </span>
            <Button type="submit" variant="outline" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : hasPassword ? "Change password" : "Add password"}
            </Button>
          </div>
        </FormSection>
      </Panel>
    </form>
  );
}
