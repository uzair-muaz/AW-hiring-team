import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui";
import { originCountries, portal, site } from "@/lib/site";

const paths = [
  { href: portal.jobs, title: "I am looking for work", detail: "See the open roles" },
  { href: "/employers", title: "I need to hire people", detail: "See how we recruit" },
];

/** What AW-TEAM does, in one statement, and the way in for each audience. */
export function Proposition() {
  return (
    <section className="bg-porcelain py-24 text-midnight lg:pb-32 lg:pt-36">
      <Container>
        <h2 className="t-statement">
          <span className="block lg:max-w-[9em]">Connecting people to opportunity.</span>
          <span className="mt-[0.3em] block lg:ml-[34.2%] lg:max-w-[9em]">Connecting businesses to talent.</span>
        </h2>

        <div className="mt-14 grid gap-x-10 gap-y-12 lg:mt-20 lg:grid-cols-12">
          <p className="t-lead max-w-[42ch] text-midnight/80 lg:col-span-4">
            {site.name} is a recruitment agency. We find people in {originCountries.slice(0, -1).join(", ")} and {originCountries.at(-1)} for employers in
            Dubai and Abu Dhabi, and stay with both sides from the first application to the offer.
          </p>
          <ul className="border-t border-midnight/25 lg:col-span-8">
            {paths.map((path) => (
              <li key={path.href} className="border-b border-midnight/25">
                <Link
                  href={path.href}
                  className="group flex items-center justify-between gap-6 py-6 transition-colors duration-300 hover:text-champagne-ink focus-visible:outline-midnight lg:py-8"
                >
                  <span className="t-display-md">{path.title}</span>
                  <span className="flex shrink-0 items-center gap-4 text-[15px] font-medium">
                    <span className="hidden sm:inline">{path.detail}</span>
                    <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-6 transition-transform duration-300 ease-expo group-hover:translate-x-1.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
