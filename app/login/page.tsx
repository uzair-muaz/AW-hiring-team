import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AuthFormFallback, AuthFrame, auth } from "@/components/auth-frame";
import { googleSignInEnabled } from "@/lib/features";
import { site } from "@/lib/site";
import { LoginForm } from "./login-form";

/** Reads the server's configuration when the page is asked for, so Google sign-in appears only where it is set up. */
async function Form() {
  await connection();
  return <LoginForm google={googleSignInEnabled()} />;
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
          <Link href="/register" className={auth.link}>
            Create a candidate account
          </Link>
        </>
      }
    >
      <Suspense fallback={<AuthFormFallback fields={2} />}>
        <Form />
      </Suspense>
    </AuthFrame>
  );
}
