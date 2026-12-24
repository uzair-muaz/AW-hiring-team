import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button, Container, Photo } from "@/components/ui";
import { cn } from "@/lib/cn";
import { images } from "@/lib/images";
import { getOpenJobs } from "@/lib/jobs/public";
import { industries, portal } from "@/lib/site";

/** Where each sector sits: two wide features on opposite sides, then a row of three. */
const wideFrame = { cell: "col-span-2 lg:col-span-8", frame: "aspect-[3/2]", sizes: "(min-width: 1024px) 60vw, 100vw", focus: undefined, wide: true };
const tallFrame = { frame: "aspect-[4/5]", sizes: "(min-width: 1024px) 30vw, 46vw", wide: false };
const cells = [
  { key: "hotels", ...wideFrame },
  { key: "housekeeping", ...tallFrame, cell: "lg:col-span-4", focus: "object-[50%_12%]" },
  { key: "construction", ...tallFrame, cell: "lg:col-span-4", focus: "object-[50%_34%]" },
  { key: "restaurants", ...wideFrame },
  { key: "logistics", ...tallFrame, cell: "lg:col-span-4", focus: "object-[50%_18%]" },
  { key: "facilities", ...tallFrame, cell: "lg:col-span-4", focus: "object-[50%_16%]" },
] as const;

/** The six sectors. A sector links to its open roles, or is plain when there are none. */
export async function Industries() {
  const jobs = (await getOpenJobs()) ?? [];
  return (
    <section id="industries" className="bg-charcoal py-24 lg:py-32">
      <Container>
        <h2 className="t-display-lg max-w-[17ch]">Talent for the industries that move economies.</h2>

        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:mt-20 lg:grid-cols-12 lg:gap-y-20">
          {cells.map(({ key, cell, frame, sizes, focus, wide }) => {
            const industry = industries.find((item) => item.key === key)!;
            const open = jobs.filter((job) => job.category === industry.title).length;
            return (
              <li key={key} className={cn("group relative", cell)}>
                <Photo image={images[key]} zoom sizes={sizes} className={frame} imageClassName={focus} />
                <div className={cn("mt-5 sm:mt-6", wide && "grid gap-x-10 gap-y-3 lg:grid-cols-2")}>
                  <h3 className={wide ? "t-display-md" : "t-display-sm max-sm:text-[1.375rem]"}>
                    {open > 0 ? (
                      <Link href={`${portal.jobs}?sector=${key}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-champagne">
                        {industry.title}
                      </Link>
                    ) : (
                      industry.title
                    )}
                  </h3>
                  <div className={cn(!wide && "mt-3")}>
                    <p className={cn("text-porcelain/85", !wide && "max-sm:hidden")}>{industry.description}</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-stone">{industry.roles.join(", ")}</p>
                    {open > 0 ? (
                      <p className="mt-4 inline-flex items-center gap-2 text-[14px] font-semibold text-champagne">
                        {open} open {open === 1 ? "role" : "roles"}
                        <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
          <li className="flex flex-col justify-between gap-10 border-t border-line pt-8 max-lg:col-span-2 lg:col-span-4">
            <p className="t-display-md max-w-[13ch]">Hiring for more than one of these?</p>
            <div>
              <p className="max-w-[36ch] text-stone">Send one enquiry for all the roles you need, and say how many people and when.</p>
              <Button href="/employers#enquiry" variant="outline" className="mt-7">
                Send Your Requirements
              </Button>
            </div>
          </li>
        </ul>
      </Container>
    </section>
  );
}
