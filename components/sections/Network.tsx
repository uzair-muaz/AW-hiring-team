import { Container } from "@/components/ui";
import { markets, originCountries } from "@/lib/site";
import { Markets } from "./Markets";
import { NetworkMap } from "./NetworkMap";

const current = markets.filter((market) => market.status === "current");
const future = markets.filter((market) => market.status === "future");
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);

/** How to read the map. Each row carries the mark it explains. */
const legend = [
  {
    term: "Where we work today",
    detail: current.map((market) => `${market.country}: ${market.place.split(" · ").join(" and ")}`).join(", "),
    mark: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
        <circle cx="12" cy="12" r="9" fill="none" stroke="var(--color-champagne)" strokeWidth="1.2" />
        <circle cx="12" cy="12" r="3.5" fill="var(--color-champagne)" />
      </svg>
    ),
  },
  {
    term: "Not yet: future markets",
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

/** Where AW-TEAM works today and where it intends to go: map, legend and skyline. */
export function Network() {
  return (
    <section id="network" className="relative isolate overflow-hidden bg-midnight py-24 lg:py-28">
      <Container>
        <div className="grid items-center gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="t-display-lg max-w-[11ch]">From East Africa to the Emirates.</h2>
            <p className="mt-8 max-w-[44ch] text-stone">
              We recruit in {list(originCountries)} for work in Dubai and Abu Dhabi. The other Gulf states are where we intend to go next. We do
              not recruit for them today.
            </p>
            <ul className="mt-10 max-w-[30rem] border-t border-line">
              {legend.map((row) => (
                <li key={row.term} className="grid grid-cols-[1.5rem_1fr] gap-x-4 border-b border-line py-4 text-[15px] leading-relaxed">
                  {row.mark}
                  <p className="text-stone">
                    <strong className="block font-semibold text-porcelain">{row.term}</strong>
                    {row.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="-mx-2 sm:mx-0 lg:col-span-7">
            <NetworkMap />
          </div>
        </div>

        <div className="relative mt-16 lg:mt-8">
          <div aria-hidden="true" className="lattice absolute -inset-x-[50vw] -top-24 bottom-0 -z-10" />
          <Markets />
        </div>
      </Container>
    </section>
  );
}
