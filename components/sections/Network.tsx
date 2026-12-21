import { Container, Eyebrow } from "@/components/ui";
import { markets } from "@/lib/site";
import { Markets } from "./Markets";
import { NetworkMap } from "./NetworkMap";

const current = markets.filter((market) => market.status === "current");
const future = markets.filter((market) => market.status === "future");
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);

/** How to read the map. Each row carries the mark it explains. */
const legend = [
  {
    term: "Current focus",
    detail: list(current.map((market) => market.country)),
    mark: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
        <circle cx="12" cy="12" r="9" fill="none" stroke="var(--color-champagne)" strokeWidth="1.2" />
        <circle cx="12" cy="12" r="3.5" fill="var(--color-champagne)" />
      </svg>
    ),
  },
  {
    term: "Future markets",
    detail: list(future.map((market) => market.country)),
    mark: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
        <circle cx="12" cy="12" r="4.5" fill="none" stroke="var(--color-stone)" strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    term: "Routes",
    detail: "Illustrative. They do not show offices, air routes or vacancies.",
    mark: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
        <path d="M2 18Q14 18 22 6" fill="none" stroke="var(--color-champagne)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
];

/**
 * Geographic coverage: the map that used to sit in the hero, now with room to be read.
 * It separates where AW is focused today from where it intends to go, in the drawing, in the
 * legend beside it and in the skyline of markets beneath it.
 */
export function Network() {
  return (
    <section id="network" className="relative isolate overflow-hidden bg-midnight py-24 lg:py-36">
      <Container>
        <div className="grid items-center gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>Where we connect</Eyebrow>
            <h2 className="t-display-lg mt-8">Connecting talent with opportunity across borders.</h2>
            <p className="mt-8 max-w-[44ch] text-stone">
              Our work begins with the United Arab Emirates, in Dubai and Abu Dhabi. The other Gulf states are where we intend
              to go next, as the business grows.
            </p>
            <dl className="mt-10 max-w-[30rem] border-t border-line">
              {legend.map((row) => (
                <div key={row.term} className="grid grid-cols-[1.5rem_1fr] gap-x-4 border-b border-line py-5">
                  <span className="pt-0.5">{row.mark}</span>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase leading-none tracking-[0.2em] text-porcelain">{row.term}</dt>
                    <dd className="mt-2.5 text-[15px] leading-relaxed text-stone">{row.detail}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div className="-mx-2 sm:mx-0 lg:col-span-7">
            <NetworkMap />
          </div>
        </div>

        <div className="relative mt-16 lg:mt-24">
          <div aria-hidden="true" className="lattice absolute -inset-x-[50vw] -top-24 bottom-0 -z-10" />
          <Markets />
        </div>
      </Container>
    </section>
  );
}
