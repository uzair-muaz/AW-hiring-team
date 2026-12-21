"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthFrame, GoogleMark, auth } from "@/components/auth-frame";
import { apiFetch } from "@/lib/api/fetcher";
import { site } from "@/lib/site";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/dashboard";
  const [error, setError] = useState<string | null>(googleError(params.get("error")));
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: fd.get("email"),
          password: fd.get("password"),
        }),
      });
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      headline={`${site.tagline}.`}
      lead="Sign in to follow your applications and see the roles open in the United Arab Emirates."
      title="Sign in"
      intro={
        <>
          New to {site.name}?{" "}
          <Link href="/register" className={auth.link}>
            Create a candidate account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit}>
        {error ? (
          <p role="alert" className={auth.error}>
            {error}
          </p>
        ) : null}
        <a href={`/api/auth/google?next=${encodeURIComponent(next)}`} className={auth.google}>
          <GoogleMark />
          Continue with Google
        </a>
        <p className={auth.divider}>or with your email</p>
        <label className={auth.field}>
          Email
          <input name="email" type="email" required autoComplete="email" className={auth.input} />
        </label>
        <label className={auth.field}>
          Password
          <input name="password" type="password" required minLength={8} autoComplete="current-password" className={auth.input} />
        </label>
        <button type="submit" disabled={loading} className={auth.submit}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthFrame>
  );
}

function googleError(code: string | null) {
  if (code === "google_unconfigured") return "Google sign-in needs a client id and secret in the environment.";
  if (code === "google_denied") return "Google sign-in was cancelled.";
  if (code === "google_unverified") return "Google did not confirm that email.";
  if (code === "google_failed") return "Google sign-in failed. Try again.";
  return null;
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
