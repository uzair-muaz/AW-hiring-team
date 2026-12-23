import { ArrowLeft, Plane } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "@/components/ui";
import { images } from "@/lib/images";
import { corridor, markets, originCountries, site } from "@/lib/site";

/**
 * Sign-in and registration. The photograph side is the landing page carried over: the Dubai skyline,
 * the serif line, champagne on midnight, and the Africa-to-Middle-East route the hero map draws.
 * The form side is the white portal the form leads into.
 */
export function AuthFrame({
  headline,
  lead,
  points,
  eyebrow,
  title,
  intro,
  children,
}: {
  /** The serif line on the photograph. Wrap a word in <em> to set it in champagne italic. */
  headline: React.ReactNode;
  lead: string;
  points?: ReadonlyArray<{ title: string; description: string }>;
  /** Small label over the form's heading. */
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  const destination = markets.find((market) => market.status === "current");

  return (
    <div className="portal grid min-h-svh bg-dash-surface text-dash-text lg:grid-cols-[minmax(0,11fr)_minmax(0,10fr)]">
      <aside className="relative isolate flex min-h-[220px] flex-col justify-between overflow-hidden bg-midnight p-5 text-porcelain sm:p-8 lg:min-h-svh lg:p-12 xl:p-14">
        <Image
          src={images.dubaiDusk.src}
          alt=""
          fill
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="-z-20 object-cover object-[50%_58%] motion-safe:animate-[auth-drift_26s_ease-in-out_infinite_alternate]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(16_16_15/0.78)_0%,rgb(16_16_15/0.28)_34%,rgb(16_16_15/0.55)_62%,rgb(16_16_15/0.94)_100%)]"
        />

        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label={`${site.name} home`}
            className="inline-flex text-porcelain focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
          >
            <Wordmark />
          </Link>
          <p className="hidden font-display text-[19px] italic text-champagne sm:block">{site.slogan}</p>
        </div>

        <div className="mt-8 max-w-[34rem] lg:mt-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne motion-safe:animate-[auth-rise_0.7s_var(--ease-expo)_both]">
            {site.descriptor}
          </p>
          <p className="mt-3 font-display text-[34px] font-medium leading-[1.02] tracking-[-0.015em] motion-safe:animate-[auth-rise_0.8s_var(--ease-expo)_0.06s_both] sm:text-[44px] lg:mt-5 lg:text-[56px] xl:text-[64px] [&_em]:text-champagne">
            {headline}
          </p>
          <p className="mt-4 hidden max-w-[27rem] text-[15px] leading-relaxed text-porcelain/80 motion-safe:animate-[auth-rise_0.8s_var(--ease-expo)_0.12s_both] sm:block lg:mt-5">
            {lead}
          </p>

          {points ? (
            <ol className="mt-8 hidden border-t border-porcelain/15 motion-safe:animate-[auth-rise_0.8s_var(--ease-expo)_0.18s_both] lg:block">
              {points.map((point, index) => (
                <li key={point.title} className="flex gap-5 border-b border-porcelain/15 py-3.5">
                  <span className="w-7 shrink-0 font-display text-[22px] leading-none text-champagne">{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block text-[14px] font-semibold text-porcelain">{point.title}</span>
                    <span className="mt-0.5 block text-[13.5px] leading-relaxed text-porcelain/70">{point.description}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : null}

          {/* The route the landing page's map draws, as one line. */}
          <div className="mt-9 hidden motion-safe:animate-[auth-rise_0.8s_var(--ease-expo)_0.24s_both] lg:block">
            <div className="flex items-end justify-between gap-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-porcelain/60">
              <span>From</span>
              <span>To</span>
            </div>
            <div className="mt-2 flex items-center gap-4">
              <span className="font-display text-[26px] leading-none">{corridor.origin}</span>
              <span aria-hidden="true" className="relative h-5 flex-1">
                <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-champagne/55" />
                <span className="absolute left-0 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-champagne" />
                <span className="absolute right-0 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-champagne" />
                <span className="absolute left-[62%] top-1/2 -translate-x-1/2 -translate-y-1/2 text-champagne motion-safe:animate-[auth-fly_7s_cubic-bezier(0.45,0,0.2,1)_infinite]">
                  <Plane size={17} strokeWidth={1.5} className="rotate-45 fill-champagne" />
                </span>
              </span>
              <span className="font-display text-[26px] leading-none">{corridor.destination}</span>
            </div>
            <div className="mt-2.5 flex items-start justify-between gap-8 text-[12.5px] leading-relaxed text-porcelain/65">
              <span className="max-w-[18rem]">{originCountries.join(" · ")}</span>
              {destination ? (
                <span className="text-right">
                  {destination.country}
                  <span className="block text-porcelain/50">{destination.place}</span>
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </aside>

      <main className="flex flex-col lg:min-h-svh">
        <div className="flex items-center justify-between px-5 pt-5 sm:px-8 lg:px-10 lg:pt-8">
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1.5 text-[13px] font-medium text-dash-muted-strong transition-colors hover:text-dash-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-ink"
          >
            <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            Back to {site.name}
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-9 sm:px-8 lg:py-10">
          <div className="w-full max-w-[408px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne-ink motion-safe:animate-[auth-rise_0.6s_var(--ease-expo)_0.05s_both]">
              {eyebrow}
            </p>
            <h1 className="mt-2.5 font-display text-[42px] font-medium leading-[1.02] tracking-[-0.015em] text-dash-text motion-safe:animate-[auth-rise_0.6s_var(--ease-expo)_0.1s_both] sm:text-[48px]">
              {title}
            </h1>
            <p className="mt-3 text-[14.5px] leading-relaxed text-dash-muted-strong motion-safe:animate-[auth-rise_0.6s_var(--ease-expo)_0.15s_both]">
              {intro}
            </p>
            <div className="motion-safe:animate-[auth-rise_0.6s_var(--ease-expo)_0.2s_both]">{children}</div>
          </div>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 pb-6 text-[12.5px] text-dash-muted-strong sm:px-8 lg:px-10">
          <p>
            © {site.year} {site.fullName}
          </p>
          <p className="flex gap-4">
            <Link href="/privacy" className="hover:text-dash-text hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-dash-text hover:underline">
              Terms
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}

/** Holds the form's place for the moment before it arrives, so nothing under it jumps. */
export function AuthFormFallback({ fields }: { fields: number }) {
  return (
    <div aria-hidden="true" className="pt-3">
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="mt-4">
          <div className="h-[18px] w-24 rounded-[3px] bg-dash-active" />
          <div className="mt-1.5 h-12 rounded-[4px] border border-dash-border bg-dash-wash" />
        </div>
      ))}
      <div className="mt-7 h-12 rounded-[4px] bg-dash-active" />
    </div>
  );
}

/** Shared pieces of the two forms. */
export const auth = {
  link: "font-semibold text-dash-text underline decoration-champagne decoration-2 underline-offset-[4px] transition-colors hover:text-champagne-ink",
  error:
    "mt-6 flex items-start gap-2.5 rounded-[4px] border border-[color-mix(in_srgb,var(--color-dash-danger)_30%,white)] bg-[color-mix(in_srgb,var(--color-dash-danger)_6%,white)] px-3.5 py-3 text-[14px] leading-relaxed text-dash-text",
  google:
    "mt-7 flex min-h-12 items-center justify-center gap-2.5 rounded-[4px] border border-dash-line bg-dash-surface px-4 text-[14px] font-semibold text-dash-text transition-colors hover:border-dash-field hover:bg-dash-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-ink",
  divider:
    "mt-6 flex items-center gap-3 text-[12px] uppercase tracking-[0.12em] text-dash-muted-strong before:h-px before:flex-1 before:bg-dash-border after:h-px after:flex-1 after:bg-dash-border",
  submit:
    "group mt-7 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-dash-text px-4 text-[14.5px] font-semibold text-white transition-colors hover:bg-dash-text-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-ink disabled:cursor-default disabled:opacity-60",
  note: "mt-5 text-[12.5px] leading-relaxed text-dash-muted-strong",
} as const;

export function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z" />
    </svg>
  );
}
