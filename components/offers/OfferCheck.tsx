"use client";

import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { apiFetch } from "@/lib/api/fetcher";

type Result =
  | { found: false; reference: string }
  | { found: true; reference: string; title: string; companyName: string; city: string | null; pay: string | null; open: boolean; posted: string; href: string | null };

/** Looks up a job reference. The answer says what a real reference proves, and what it does not. */
export function OfferCheck() {
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function look(event: React.FormEvent) {
    event.preventDefault();
    const reference = input.current?.value.trim() ?? "";
    if (!reference) {
      setResult(null);
      setError("Type the reference first.");
      return input.current?.focus();
    }
    setBusy(true);
    setError(null);
    try {
      setResult(await apiFetch<Result>(`/api/offers/check?ref=${encodeURIComponent(reference)}`));
    } catch (cause) {
      setResult(null);
      setError(cause instanceof Error && cause.message ? cause.message : "The look-up did not work. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form noValidate role="search" aria-label="Check a reference" onSubmit={look} className="flex flex-col gap-3 sm:flex-row">
        <label className="flex-1">
          <span className="text-[14px] font-semibold">Job reference</span>
          <input
            ref={input}
            name="reference"
            maxLength={40}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="AWT-1A2B3C4D"
            aria-invalid={error ? true : undefined}
            aria-describedby="offer-check-result"
            className="mt-2 block h-[54px] w-full border border-midnight/45 bg-white px-4 text-[16px] uppercase tracking-[0.06em] transition-colors duration-200 placeholder:text-midnight/55 hover:border-midnight focus:border-midnight focus:outline-2 focus:outline-offset-0 focus:outline-midnight"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-[54px] cursor-pointer items-center justify-center gap-3 bg-midnight px-7 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-porcelain transition-[background-color,transform] duration-200 hover:bg-graphite active:scale-[0.97] disabled:cursor-default disabled:opacity-60 sm:self-end"
        >
          <Search aria-hidden="true" className="size-4" strokeWidth={1.75} />
          {busy ? "Looking…" : "Look it up"}
        </button>
      </form>

      <div id="offer-check-result" role="status" className="mt-6">
        {error ? <p className="border-l-2 border-dash-danger bg-white px-5 py-4 text-[15px]">{error}</p> : null}
        {result?.found === false ? (
          <div className="border-l-2 border-dash-danger bg-white px-6 py-6">
            <h3 className="text-[18px] font-semibold">We have no role with the reference {result.reference}.</h3>
            <p className="mt-2 max-w-[56ch] text-[15.5px] leading-relaxed text-midnight/80">
              Check each letter and number once more. If they are right, the offer did not come from us. Do not pay, do not send documents, and{" "}
              <a href="#report" className="font-semibold underline decoration-champagne-ink underline-offset-4">
                tell us about it
              </a>
              .
            </p>
          </div>
        ) : null}
        {result?.found ? (
          <div className="border-l-2 border-dash-success bg-white px-6 py-6">
            <h3 className="text-[18px] font-semibold">{result.open ? "This is a role we published, and it is open." : "This is a role we published. It is now closed."}</h3>
            <dl className="mt-4 border-t border-midnight/20">
              {[
                ["Role", result.title],
                ["Employer", result.companyName],
                ["Place", [result.city, "United Arab Emirates"].filter(Boolean).join(", ")],
                ["Pay", result.pay ?? "Not confirmed yet"],
                ["Published", result.posted],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-midnight/20 py-2.5 text-[15px]">
                  <dt className="text-midnight/70">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 max-w-[58ch] text-[15.5px] leading-relaxed text-midnight/80">
              Compare this with what you were offered. A real reference does not prove that the person who wrote to you works for us: anyone can copy it from
              this site. If they ask for money, it is not us.
            </p>
            {result.href ? (
              <Link href={result.href} className="mt-3 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline decoration-champagne-ink underline-offset-4">
                Read the full role
                <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
