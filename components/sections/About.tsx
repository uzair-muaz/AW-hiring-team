import { ParallaxImage } from "@/components/animations";
import { Container, Eyebrow, Photo, TextLink } from "@/components/ui";
import { images } from "@/lib/images";
import { site } from "@/lib/site";

/** No history or figures here: none have been supplied. */
const approach = [
  { term: "For candidates", detail: "The whole role in front of you before you register, a clear place to follow your application, and an answer even when it is no." },
  { term: "For employers", detail: "One team that finds, screens and puts forward people who fit, so you spend your time on the ones worth meeting." },
  { term: "For both", detail: "The same facts about the job on each side: the work, the place, the pay and what is asked." },
];

/** What AW-TEAM does and for whom. */
export function About() {
  return (
    <section id="about" className="bg-charcoal py-24 lg:py-40">
      <Container className="grid gap-x-10 gap-y-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Eyebrow>About {site.name}</Eyebrow>
          <h2 className="t-display-lg mt-8 max-w-[16ch]">
            We recruit in Africa for employers in the Emirates.
          </h2>

          <p className="t-lead mt-10 max-w-[46ch] text-porcelain lg:mt-14">
            {site.name} is an international recruitment and workforce agency. We connect people from African countries with
            employers in the United Arab Emirates, and we are building towards the wider Middle East.
          </p>
          <dl className="mt-10 max-w-[54ch] border-t border-line">
            {approach.map((point) => (
              <div key={point.term} className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[9rem_1fr]">
                <dt className="text-[15px] font-semibold text-porcelain">{point.term}</dt>
                <dd className="text-[15px] leading-relaxed text-stone">{point.detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex max-w-[50ch] flex-wrap gap-x-10 gap-y-2">
            <TextLink href="#journey">How it works</TextLink>
            <TextLink href="/employers">For employers</TextLink>
          </div>
        </div>

        {/* The smaller picture overlaps the portrait's lower corner and reaches back towards the text. */}
        <div className="relative pb-[24%] sm:pb-[18%] lg:col-span-5 lg:col-start-8 lg:pb-36">
          <ParallaxImage
            src={images.aboutPortrait.src}
            alt={images.aboutPortrait.alt}
            sizes="(min-width: 1024px) 36vw, 82vw"
            className="ml-auto aspect-[4/5] w-[82%] lg:w-full"
            imageClassName="object-[50%_18%]"
          />
          <Photo
            image={images.aboutKitchen}
            sizes="(min-width: 1024px) 24vw, 60vw"
            className="!absolute bottom-0 left-0 aspect-[3/2] w-[58%] border-[6px] border-charcoal lg:-left-[30%] lg:w-[64%]"
          />
        </div>
      </Container>
    </section>
  );
}
