import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/animations";
import { Container, Eyebrow, SectorIcon } from "@/components/ui";
import { images } from "@/lib/images";
import { industries, moreSectors, type IndustryKey } from "@/lib/site";
import { SectorCell } from "./SectorCell";

/** Where each tile sits in the 12-column mosaic. Mixed sizes keep the grid from reading as identical cards. */
const layout: Record<IndustryKey, string> = {
  construction: "lg:col-span-5 lg:row-span-2",
  healthcare: "lg:col-span-4 lg:row-span-2",
  hospitality: "lg:col-span-3 lg:row-span-2",
  logistics: "lg:col-span-4",
  trades: "lg:col-span-4",
  facilities: "lg:col-span-4",
};

/** Reading order of the tiles. The three tall ones lead; the three wide ones form the row under them. */
const order: IndustryKey[] = ["construction", "healthcare", "hospitality", "logistics", "trades", "facilities"];

/** Which part of a picture to keep when its tile crops it. Only needed where the subject is off-centre. */
const focus: Partial<Record<IndustryKey, string>> = {
  construction: "object-[62%_50%]",
  hospitality: "lg:object-[14%_50%]",
  healthcare: "object-[50%_28%] lg:object-[58%_50%]",
  trades: "object-[50%_40%]",
  facilities: "object-[50%_46%]",
};

export function Industries() {
  return (
    <section id="industries" className="bg-paper py-24 text-navy lg:py-36">
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Eyebrow>Industries we serve</Eyebrow>
            <h2 className="t-display-lg mt-7 max-w-[16ch]">
              Talent for the industries that move <span className="accent-on-light">economies.</span>
            </h2>
          </div>
          <p className="t-lead max-w-[44ch] text-slate-warm lg:col-span-4 lg:col-start-9 lg:pb-3">
            Ten sectors, and in every one of them roles at each level: professional, skilled and support.
          </p>
        </div>

        <Reveal
          stagger={0.07}
          className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-flow-dense lg:auto-rows-[270px] lg:grid-cols-12"
        >
          {order.map((key) => {
            const industry = industries.find((entry) => entry.key === key)!;
            const image = images[industry.key];
            return (
              <a
                key={industry.key}
                href="#contact"
                aria-label={`${industry.title}: enquire about recruitment`}
                className={`group relative isolate block aspect-[4/3] overflow-hidden bg-navy text-ivory lg:aspect-auto ${layout[industry.key]}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                  className={`photo -z-10 object-cover transition-transform duration-700 ease-expo group-hover:scale-[1.04] motion-reduce:transition-none ${focus[industry.key] ?? ""}`}
                />
                {/* The grade eases off on hover, so the picture warms up under the pointer. */}
                <div aria-hidden="true" className="photo-grade -z-10 transition-opacity duration-500 group-hover:opacity-40" />
                {/* A scrim that is dark where the caption sits, whatever the photograph is doing there. */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(10_22_40/0.96)_0%,rgb(10_22_40/0.78)_22%,rgb(10_22_40/0.3)_48%,rgb(10_22_40/0.1)_70%,rgb(10_22_40/0.28)_100%)]"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-5 top-5 grid size-11 place-items-center border border-ivory/50 bg-navy/45 transition-[background-color,border-color,color] duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-navy"
                >
                  <ArrowUpRight
                    className="size-5 transition-transform duration-300 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-6 lg:p-7">
                  <h3 className="t-display-sm">{industry.title}</h3>
                  <p className="mt-2 max-w-[36ch] text-[15px] leading-snug text-ivory/80">{industry.description}</p>
                </div>
              </a>
            );
          })}
        </Reveal>

        <Reveal stagger={0.06} className="mt-4 grid border-b border-navy/15 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {moreSectors.map((sector, n) => (
            <SectorCell
              key={sector.title}
              index={n}
              className={`border-t border-navy/15 py-8 sm:pr-8 ${n > 0 ? "lg:border-l lg:pl-8" : ""} ${n % 2 === 1 ? "sm:max-lg:border-l sm:max-lg:pl-8" : ""}`}
            >
              <SectorIcon name={sector.icon} className="size-10 text-gold-deep" />
              <h3 className="t-display-sm mt-5">{sector.title}</h3>
              <p className="mt-2 max-w-[30ch] text-[15px] leading-snug text-slate-warm">{sector.description}</p>
            </SectorCell>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
