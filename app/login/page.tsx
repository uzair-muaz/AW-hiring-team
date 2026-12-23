import { connection } from "next/server";
import { Suspense } from "react";
import { AuthFormFallback, AuthFrame } from "@/components/auth-frame";
import { AuthSwitch } from "@/components/auth-links";
import { emailEnabled, googleSignInEnabled } from "@/lib/features";
import { site } from "@/lib/site";
import { LoginForm } from "./login-form";

/** Reads the server's configuration when the page is asked for, so Google sign-in appears only where it is set up. */
async function Form() {
  await connection();
  return <LoginForm google={googleSignInEnabled()} reset={emailEnabled()} />;
}

export default function LoginPage() {
  return (
    <AuthFrame
      headline={
        <>
          African talent, <em>Middle East</em> opportunity.
        </>
      }
      lead="Sign in to follow your applications and see the roles open in the United Arab Emirates."
      eyebrow="Candidate & recruiter portal"
      title="Welcome back"
      intro={
        <>
          New to {site.name}?{" "}
          <AuthSwitch href="/register">Create a candidate account</AuthSwitch>
        </>
      }
    >
      <Suspense fallback={<AuthFormFallback fields={2} />}>
        <Form />
      </Suspense>
    </AuthFrame>
  );
}
