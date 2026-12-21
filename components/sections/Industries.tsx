import { Container, Eyebrow, Photo } from "@/components/ui";
import { images } from "@/lib/images";
import { industries } from "@/lib/site";

/** Where each picture's subject sits, so the 4:5 card crop keeps them in frame. */
const focus: Partial<Record<(typeof industries)[number]["key"], string>> = {
  hotels: "object-[42%_50%]",
  restaurants: "object-[66%_50%]",
  housekeeping: "object-[84%_50%]",
  logistics: "object-[60%_50%]",
  construction: "object-[46%_50%]",
  facilities: "object-[30%_38%]",
};

/** The six sectors, as image-led cards: the photograph first, a title and one line beneath it. */
export function Industries() {
  return (
    <section id="industries" className="bg-charcoal py-24 lg:py-36">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Industries we serve</Eyebrow>
            <h2 className="t-display-lg mt-8">The sectors we recruit for.</h2>
          </div>
          <p className="max-w-[40ch] text-stone lg:pb-2">
            Operational and general workforce roles, in the six sectors where our recruitment is focused.
          </p>
        </div>

        <ul className="mt-14 grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-8">
          {industries.map((industry) => (
            <li key={industry.key} className="group border border-line transition-colors duration-500 hover:border-champagne/50">
              <Photo
                image={images[industry.key]}
                mono
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw"
                className="aspect-[3/2] sm:aspect-[4/5]"
                imageClassName={focus[industry.key]}
              />
              <div className="border-t border-line px-6 pb-7 pt-6 transition-colors duration-500 group-hover:border-champagne/50">
                <h3 className="t-display-sm">{industry.title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-stone">{industry.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
