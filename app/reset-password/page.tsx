import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFormFallback, AuthFrame } from "@/components/auth-frame";
import { AuthSwitch } from "@/components/auth-links";
import { ResetForm } from "./reset-form";

// The link's token is in this page's address, so the address is never passed on to another site.
export const metadata: Metadata = { title: "Set a new password", referrer: "no-referrer" };

export default function ResetPasswordPage() {
  return (
    <AuthFrame
      headline={
        <>
          Set a <em>new</em> password.
        </>
      }
      lead="Your profile and applications stay as you left them."
      eyebrow="Your account"
      title="Set a new password"
      intro={
        <>
          Remembered the old one? <AuthSwitch href="/login">Sign in</AuthSwitch>
        </>
      }
    >
      <Suspense fallback={<AuthFormFallback fields={2} />}>
        <ResetForm />
      </Suspense>
    </AuthFrame>
  );
}
