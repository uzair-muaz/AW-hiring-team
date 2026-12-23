import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AuthFormFallback, AuthFrame, auth } from "@/components/auth-frame";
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
      lead="Register once. Then browse the roles open in the United Arab Emirates and apply from your account."
      points={portalFeatures}
      eyebrow="Candidate account"
      title="Create your account"
      intro={
        <>
          Already registered?{" "}
          <Link href="/login" className={auth.link}>
            Sign in
          </Link>
        </>
      }
    >
      <Suspense fallback={<AuthFormFallback fields={3} />}>
        <Form />
      </Suspense>
    </AuthFrame>
  );
}
