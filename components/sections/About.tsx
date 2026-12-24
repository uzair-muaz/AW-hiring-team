import { ParallaxImage } from "@/components/animations";
import { TextLink } from "@/components/ui";
import { images } from "@/lib/images";
import { site } from "@/lib/site";

/** No history or figures here: none have been supplied. */
const approach = [
  { term: "For candidates", detail: "You see the whole job before you register, follow your application as it moves, and get an answer even when it is no." },
  { term: "For employers", detail: "One team finds and screens applicants, so you spend your time on the people worth meeting." },
  { term: "Our approach", detail: "Both sides get the same facts about the work, the place and the pay. We promise no job and no visa, because neither is ours to give." },
];

/** The problem AW-TEAM works on and how it treats each side. The portrait runs to the window's edge. */
export function About() {
  return (
    <section id="about" className="grid bg-porcelain text-midnight lg:grid-cols-12">
      <ParallaxImage
        src={images.aboutPortrait.src}
        alt={images.aboutPortrait.alt}
        sizes="(min-width: 1024px) 42vw, 100vw"
        className="aspect-[4/5] max-h-[92svh] w-full lg:col-span-5 lg:aspect-auto lg:max-h-none lg:min-h-[54rem]"
        // No drift, and held near the top, so his head is whole at every width.
        parallax={false}
        imageClassName="object-[52%_10%]"
      />
      <div className="flex flex-col justify-center px-6 py-20 md:px-10 lg:col-span-7 lg:py-32 lg:pl-[9%] lg:pr-[max(3.5rem,calc((100vw-1360px)/2+3.5rem))]">
        <h2 className="t-display-lg max-w-[15ch]">Opportunity should never be limited by geography.</h2>
        <p className="t-lead mt-10 max-w-[52ch] text-midnight/85">
          Capable people and open jobs are often in different countries. Between them are adverts that leave out the pay and offers that are hard to
          check. {site.name} exists to make that path clear for both sides.
        </p>
        <dl className="mt-12 max-w-[44rem] border-t border-midnight/25">
          {approach.map((point) => (
            <div key={point.term} className="grid gap-x-8 gap-y-1.5 border-b border-midnight/25 py-6 sm:grid-cols-[9rem_1fr]">
              <dt className="font-semibold">{point.term}</dt>
              <dd className="max-w-[52ch] text-midnight/75">{point.detail}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8">
          <TextLink href="#responsible" on="light">
            What we commit to
          </TextLink>
        </div>
      </div>
    </section>
  );
}
