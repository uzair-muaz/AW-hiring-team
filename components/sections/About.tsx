import { ParallaxImage } from "@/components/animations";
import { Container, Eyebrow, Photo, TextLink } from "@/components/ui";
import { images } from "@/lib/images";
import { site } from "@/lib/site";

/** Introduction: what AW does and for whom, beside two photographs of people at work. */
export function About() {
  return (
    <section id="about" className="bg-charcoal py-24 lg:py-40">
      <Container className="grid gap-x-10 gap-y-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Eyebrow>About AW</Eyebrow>
          <h2 className="t-display-lg mt-8 max-w-[15ch]">
            Talent has no borders. <span className="text-stone">Neither should opportunity.</span>
          </h2>

          <p className="t-lead mt-12 max-w-[44ch] text-porcelain lg:mt-16">
            {site.name} is an international recruitment and workforce agency. We connect people from African countries with
            employers across the Middle East.
          </p>
          <p className="mt-6 max-w-[50ch] text-stone">
            Our first focus is the United Arab Emirates, in Dubai and Abu Dhabi, and we are building towards the wider region.
            For candidates, that means a clear route to work abroad. For employers, it means a dependable way to reach people
            who are ready to work.
          </p>
          <div className="mt-10 flex max-w-[50ch] flex-wrap gap-x-10 gap-y-2 border-t border-line pt-6">
            <TextLink href="#journey">For candidates</TextLink>
            <TextLink href="#employers">For employers</TextLink>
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
            imageClassName="object-[30%_50%]"
          />
        </div>
      </Container>
    </section>
  );
}
