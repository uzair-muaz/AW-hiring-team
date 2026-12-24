import { Container } from "@/components/ui";
import { industries, markets, originCountries } from "@/lib/site";

const cities = markets.find((market) => market.status === "current")?.place.split(" · ") ?? [];

/** Counted from lib/site.ts, so they stay true when it changes. No placement or client numbers: none exist yet. */
const facts = [
  { figure: originCountries.length, label: "countries we recruit in", detail: originCountries.join(", ") },
  { figure: cities.length, label: "cities the work is in", detail: cities.join(", ") },
  { figure: industries.length, label: "industries we recruit for", detail: "Hotels to construction sites" },
];

/** The one number that matters to a candidate, set as large as the page allows, before the open roles. */
export function NoFees() {
  return (
    <section className="bg-champagne py-20 text-midnight lg:py-28">
      <Container>
        <div className="grid items-end gap-x-10 gap-y-8 lg:grid-cols-12">
          <h2 className="lg:col-span-8">
            <span className="t-figure block">AED 0</span>
            <span className="t-display-md mt-5 block lg:mt-7">is what a candidate pays us.</span>
          </h2>
          <p className="t-lead max-w-[38ch] text-midnight/85 lg:col-span-4 lg:pb-1.5">
            Nothing to register, nothing to apply, and nothing after you are selected. The employer pays for our work.
          </p>
        </div>
        <dl className="mt-14 grid border-t border-midnight/40 sm:grid-cols-3 sm:gap-x-10 lg:mt-20">
          {facts.map((fact) => (
            <div key={fact.label} className="border-midnight/40 py-5 max-sm:border-b sm:pb-0">
              <dt className="text-[17px] font-semibold">
                {fact.figure} {fact.label}
              </dt>
              <dd className="mt-0.5 text-[15px] text-midnight/80">{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
