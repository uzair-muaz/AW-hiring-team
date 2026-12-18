"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { apiFetch } from "@/lib/api/fetcher";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/dashboard";
  const [error, setError] = useState<string | null>(null);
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
      <div className="flex min-h-screen items-center justify-center bg-navy px-4 text-ivory">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-md rounded-2xl border border-ivory/15 bg-navy-2 p-8"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">AW-TEAM</p>
          <h1 className="mt-3 text-2xl font-semibold text-ivory">Sign in</h1>
          <p className="mt-2 text-sm text-mist">
            New here?{" "}
            <Link href="/register" className="text-gold hover:underline">
              Create an account
            </Link>
          </p>
          {error && (
            <p className="mt-4 rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}
          <label className="mt-6 block text-sm text-mist">
            Email
            <input
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-ivory/20 bg-navy px-3 py-2 text-ivory"
            />
          </label>
          <label className="mt-4 block text-sm text-mist">
            Password
            <input
              name="password"
              type="password"
              required
              minLength={8}
              className="mt-1 w-full rounded-lg border border-ivory/20 bg-navy px-3 py-2 text-ivory"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-gold py-2.5 text-sm font-medium text-navy disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}