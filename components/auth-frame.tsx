import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "@/components/ui";
import { images } from "@/lib/images";
import { site } from "@/lib/site";

/**
 * Sign-in and registration. The left half is the landing page carried over: midnight ground, the
 * Dubai skyline, the serif line. The right half is the light portal the form leads into.
 */
export function AuthFrame({
  headline,
  lead,
  points,
  title,
  intro,
  children,
}: {
  /** The serif line on the brand side. */
  headline: string;
  lead: string;
  points?: ReadonlyArray<{ title: string; description: string }>;
  /** The form's heading. */
  title: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh bg-dash-bg text-dash-text lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative isolate hidden overflow-hidden bg-midnight text-porcelain lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
        <Image
          src={images.dubaiDusk.src}
          alt=""
          fill
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 46vw, 1px"
          className="-z-20 object-cover object-[50%_60%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(16_16_15/0.82)_0%,rgb(16_16_15/0.45)_38%,rgb(16_16_15/0.9)_100%)]" />
        <Link href="/" aria-label={`${site.name} home`} className="inline-flex self-start text-porcelain focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne">
          <Wordmark />
        </Link>
        <div className="max-w-[30rem]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne">{site.descriptor}</p>
          <p className="mt-5 font-display text-[44px] font-medium leading-[1.04] tracking-[-0.01em] xl:text-[52px]">{headline}</p>
          <p className="mt-5 max-w-[26rem] text-[15px] leading-relaxed text-porcelain/80">{lead}</p>
          {points ? (
            <ol className="mt-9 border-t border-porcelain/15">
              {points.map((point, index) => (
                <li key={point.title} className="flex gap-5 border-b border-porcelain/15 py-4">
                  <span className="font-display text-[22px] leading-none text-champagne">{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block text-[14px] font-semibold text-porcelain">{point.title}</span>
                    <span className="mt-1 block text-[13.5px] leading-relaxed text-porcelain/70">{point.description}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </aside>

      <main className="flex min-h-svh flex-col">
        {/* On a phone the brand side shrinks to a midnight bar. */}
        <div className="flex h-14 items-center justify-between bg-midnight px-4 text-porcelain lg:hidden">
          <Link href="/" aria-label={`${site.name} home`} className="inline-flex text-porcelain">
            <Wordmark />
          </Link>
          <Link href="/" className="text-[13px] font-medium text-stone hover:text-porcelain">
            Back to the site
          </Link>
        </div>
        <div className="hidden justify-end px-10 pt-8 lg:flex">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-dash-muted-strong transition-colors hover:text-dash-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-ink"
          >
            <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            Back to {site.name}
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[400px]">
            <h1 className="font-display text-[40px] font-medium leading-[1.05] tracking-[-0.01em] text-dash-text">{title}</h1>
            <p className="mt-2.5 text-[14.5px] leading-relaxed text-dash-muted-strong">{intro}</p>
            {children}
          </div>
        </div>
        <p className="px-4 pb-6 text-center text-[12.5px] text-dash-muted-strong sm:px-8">
          © {site.year} {site.fullName}. {site.slogan}.
        </p>
      </main>
    </div>
  );
}

/** The form parts both screens share. Plain elements, styled like the portal's fields. */
export const auth = {
  link: "font-semibold text-champagne-ink underline decoration-[color-mix(in_srgb,var(--color-champagne-ink)_40%,transparent)] underline-offset-[3px] transition-colors hover:text-dash-text",
  error:
    "mt-6 rounded-[4px] border border-l-[3px] border-dash-border border-l-dash-danger bg-dash-surface px-4 py-3 text-[14px] leading-relaxed text-dash-text",
  google:
    "mt-7 flex min-h-11 items-center justify-center gap-2.5 rounded-[4px] border border-dash-line bg-dash-surface px-4 text-[14px] font-semibold text-dash-text transition-colors hover:border-dash-field hover:bg-dash-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-ink",
  divider:
    "mt-6 flex items-center gap-3 text-[12px] text-dash-muted-strong before:h-px before:flex-1 before:bg-dash-border after:h-px after:flex-1 after:bg-dash-border",
  field: "mt-4 block text-[13px] font-semibold text-dash-text",
  input:
    "mt-1.5 block min-h-11 w-full rounded-[4px] border border-dash-field bg-dash-surface px-3 text-[16px] font-normal text-dash-text placeholder:text-dash-muted focus:border-champagne-ink focus:outline-2 focus:outline-offset-1 focus:outline-champagne-ink sm:text-[15px]",
  hint: "mt-1.5 block text-[12.5px] font-normal text-dash-muted-strong",
  submit:
    "mt-7 min-h-[46px] w-full cursor-pointer rounded-[4px] bg-champagne px-4 text-[14px] font-bold text-midnight transition-colors hover:bg-champagne-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-text disabled:cursor-default disabled:opacity-60",
  note: "mt-6 text-[12.5px] leading-relaxed text-dash-muted-strong",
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
