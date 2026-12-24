import { contact } from "@/lib/site";

/** Shown when the roles could not be read. It says so, and never passes for an empty list. */
export function JobsUnavailable({ what = "The roles", retry }: { what?: string; retry: string }) {
  return (
    <div role="alert" className="border-y border-midnight/25 py-12">
      <h2 className="t-display-md">{what} could not be loaded.</h2>
      <p className="mt-4 max-w-[52ch] text-midnight/75">
        The fault is on our side and it does not mean that nothing is open. Try again in a minute, or write to{" "}
        <a href={`mailto:${contact.email}`} className="font-semibold text-midnight underline decoration-champagne-ink underline-offset-4">
          {contact.email}
        </a>
        .
      </p>
      {/* A full page load on purpose, so the request is really made again. */}
      <a
        href={retry}
        className="mt-8 inline-flex h-[54px] items-center bg-midnight px-7 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-porcelain transition-[background-color,transform] duration-200 hover:bg-graphite active:scale-[0.97]"
      >
        Try again
      </a>
    </div>
  );
}
