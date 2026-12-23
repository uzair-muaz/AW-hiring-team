import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, Eyebrow, Photo } from "@/components/ui";
import { cn } from "@/lib/cn";
import { images } from "@/lib/images";
import { getOpenJobs } from "@/lib/jobs/public";
import { industries, portal } from "@/lib/site";

/** The upright pictures are cut to a wide frame on phones. This keeps the face and the hands in it. */
const focus: Partial<Record<(typeof industries)[number]["key"], string>> = {
  housekeeping: "object-[50%_12%]",
  logistics: "object-[50%_18%]",
  construction: "object-[50%_34%]",
  facilities: "object-[50%_16%]",
};

/** The six sectors. A card links to its open roles, or is a plain card when there are none. */
export async function Industries() {
  const jobs = (await getOpenJobs()) ?? [];
  return (
    <section id="industries" className="bg-charcoal py-24 lg:py-36">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Industries we serve</Eyebrow>
            <h2 className="t-display-lg mt-8">The sectors we recruit for.</h2>
          </div>
          <p className="max-w-[40ch] text-stone lg:pb-2">Skilled and operational roles in the six sectors where our recruitment is focused.</p>
        </div>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
          {industries.map((industry, n) => {
            const large = n < 2;
            const open = jobs.filter((job) => job.category === industry.title).length;
            return (
              <li key={industry.key} className={cn("group relative flex flex-col border border-line transition-colors duration-500 hover:border-champagne/50", large && "sm:col-span-2")}>
                <Photo
                  image={images[industry.key]}
                  zoom
                  sizes={large ? "(min-width: 1024px) 46vw, 100vw" : "(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"}
                  className={large ? "aspect-[3/2]" : "aspect-[5/4] sm:aspect-[4/5]"}
                  imageClassName={focus[industry.key]}
                />
                <div className="flex flex-1 flex-col border-t border-line px-6 pb-6 pt-6 transition-colors duration-500 group-hover:border-champagne/50">
                  <h3 className={large ? "t-display-sm" : "font-display text-[1.5rem] font-medium leading-[1.12]"}>
                    {open > 0 ? (
                      <Link href={`${portal.jobs}?sector=${industry.key}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-champagne">
                        {industry.title}
                      </Link>
                    ) : (
                      industry.title
                    )}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-stone">{industry.description}</p>
                  {open > 0 ? (
                    <p className="mt-auto flex items-center justify-between gap-4 pt-5 text-[13.5px] font-semibold text-champagne">
                      {open} open {open === 1 ? "role" : "roles"}
                      <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
