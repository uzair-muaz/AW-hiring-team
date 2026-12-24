import { ParallaxImage } from "@/components/animations";
import { Button, Container } from "@/components/ui";
import { images } from "@/lib/images";
import { portal } from "@/lib/site";

const paths = [
  { title: "Looking for work?", description: "Read every open role in full. Applying is free.", action: "Find Opportunities", href: portal.jobs },
  { title: "Need to hire?", description: "Tell us the roles, how many people and when.", action: "Hire Talent", href: "/employers#enquiry" },
];

/** Closing statement over a full-width photograph, then one next step for each audience on a plain band, clear of the picture. */
export function FinalCTA() {
  return (
    <section className="bg-midnight">
      <div className="relative isolate overflow-hidden lg:flex lg:min-h-[max(82svh,46vw)] lg:items-center">
        <Container className="pb-4 pt-24 md:pt-28 lg:py-24">
          <h2 className="t-display-lg text-balance lg:max-w-[52%]">
            <span className="block">The world is full of opportunity.</span>
            <span className="accent block">Let’s help you reach it.</span>
          </h2>
        </Container>
        <ParallaxImage
          src={images.closing.src}
          alt={images.closing.alt}
          sizes="(min-width: 1024px) 100vw, 150vw"
          reveal={false}
          parallax={false}
          develop
          grade={false}
          className="fade-top aspect-square sm:aspect-[3/2] lg:!absolute lg:inset-0 lg:-z-20 lg:aspect-auto lg:[mask-image:none]!"
          imageClassName="object-[84%_50%] lg:object-[50%_18%]"
        />
        {/* Desktop: quiet behind the headline on the left, clear over the person, and into the band below. */}
        <div aria-hidden="true" className="closing-shade absolute inset-0 -z-10 hidden lg:block" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 hidden h-1/3 bg-gradient-to-t from-midnight to-transparent lg:block" />
      </div>

      <Container className="grid gap-12 pb-20 pt-10 sm:grid-cols-2 sm:gap-10 lg:pb-28">
        {paths.map((path, n) => (
          <div key={path.title} className="flex flex-col items-start border-t border-porcelain/35 pt-7">
            <h3 className="t-display-md">{path.title}</h3>
            <p className="mb-8 mt-3 max-w-[40ch] text-stone">{path.description}</p>
            <Button href={path.href} variant={n === 0 ? "primary" : "outline"} className="mt-auto w-full sm:w-auto">
              {path.action}
            </Button>
          </div>
        ))}
      </Container>
    </section>
  );
}
