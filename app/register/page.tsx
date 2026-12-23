import { connection } from "next/server";
import { Suspense } from "react";
import { AuthFormFallback, AuthFrame } from "@/components/auth-frame";
import { AuthSwitch } from "@/components/auth-links";
import { googleSignInEnabled } from "@/lib/features";
import { portalFeatures } from "@/lib/site";
import { RegisterForm } from "./register-form";

/** Reads the server's configuration when the page is asked for, so Google sign-in appears only where it is set up. */
async function Form() {
  await connection();
  return <RegisterForm google={googleSignInEnabled()} />;
}

export default function RegisterPage() {
  return (
    <AuthFrame
      headline={
        <>
          Your next job starts with a <em>profile</em>.
        </>
      }
      lead="Register once, then apply for any role open in the United Arab Emirates with the same profile."
      points={portalFeatures}
      eyebrow="Candidate account"
      title="Create your account"
      intro={
        <>
          Already registered?{" "}
          <AuthSwitch href="/login">Sign in</AuthSwitch>
        </>
      }
    >
      <Suspense fallback={<AuthFormFallback fields={3} />}>
        <Form />
      </Suspense>
    </AuthFrame>
  );
}
