import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AuthFormFallback, AuthFrame } from "@/components/auth-frame";
import { AuthSwitch } from "@/components/auth-links";
import { emailEnabled } from "@/lib/features";
import { ForgotForm, WriteToUs } from "./forgot-form";

export const metadata: Metadata = { title: "Forgot your password" };

async function Form() {
  await connection();
  return emailEnabled() ? <ForgotForm /> : <WriteToUs />;
}

export default function ForgotPasswordPage() {
  return (
    <AuthFrame
      headline={
        <>
          Set a <em>new</em> password.
        </>
      }
      lead="Your profile and applications stay as you left them."
      eyebrow="Your account"
      title="Forgot your password?"
      intro={
        <>
          Remembered it? <AuthSwitch href="/login">Sign in</AuthSwitch>
        </>
      }
    >
      <Suspense fallback={<AuthFormFallback fields={1} />}>
        <Form />
      </Suspense>
    </AuthFrame>
  );
}
