"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFrame, GoogleMark, auth } from "@/components/auth-frame";
import { apiFetch } from "@/lib/api/fetcher";
import { portalFeatures } from "@/lib/site";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: fd.get("email"),
          password: fd.get("password"),
          displayName: fd.get("displayName"),
        }),
      });
      router.push("/dashboard/profile");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      headline="Your next job starts with a profile."
      lead="Register once. Then browse the roles open in the United Arab Emirates and apply from your account."
      points={portalFeatures}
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
      <form onSubmit={onSubmit}>
        {error ? (
          <p role="alert" className={auth.error}>
            {error}
          </p>
        ) : null}
        <a href="/api/auth/google?next=/dashboard/profile" className={auth.google}>
          <GoogleMark />
          Continue with Google
        </a>
        <p className={auth.divider}>or with your email</p>
        <label className={auth.field}>
          Full name
          <input name="displayName" autoComplete="name" required className={auth.input} />
        </label>
        <label className={auth.field}>
          Email
          <input name="email" type="email" required autoComplete="email" className={auth.input} />
        </label>
        <label className={auth.field}>
          Password
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className={auth.input} />
          <span className={auth.hint}>At least 8 characters.</span>
        </label>
        <button type="submit" disabled={loading} className={auth.submit}>
          {loading ? "Creating your account…" : "Create account"}
        </button>
        <p className={auth.note}>
          Registering lets you apply for roles. Employers make the selection, and no stage guarantees a job offer or a visa.
        </p>
      </form>
    </AuthFrame>
  );
}
