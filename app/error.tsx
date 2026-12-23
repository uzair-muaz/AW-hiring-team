"use client";

import { useEffect } from "react";
import { site } from "@/lib/site";

/** Fallback for an unexpected error on a public page or a sign-in screen. The portal has its own, inside the shell. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mkt flex min-h-dvh flex-1 flex-col justify-center bg-midnight px-6 py-20 text-porcelain md:px-10 lg:px-14">
      <div className="mx-auto w-full max-w-[1360px]">
        <p className="t-label text-champagne">{site.name}</p>
        <h1 className="t-display-lg mt-8 max-w-[14ch]">Something went wrong on our side.</h1>
        <p className="t-lead mt-7 max-w-[46ch] text-stone">Nothing you entered has been lost from your account. Try again, or go back to the home page.</p>
        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex h-[54px] items-center justify-center bg-champagne px-7 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-midnight transition-[background-color,transform] duration-200 hover:bg-champagne-hover active:scale-[0.97]"
          >
            Try again
          </button>
          {/* A full page load on purpose: it clears whatever state led to the error. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="inline-flex h-[54px] items-center justify-center border border-porcelain/35 px-7 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-porcelain transition-[background-color,color,border-color] duration-200 hover:border-porcelain hover:bg-porcelain hover:text-midnight"
          >
            Home page
          </a>
        </div>
      </div>
    </div>
  );
}
