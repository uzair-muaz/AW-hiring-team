"use client";

import { useRef } from "react";
import { DESKTOP_MOTION, gsap, useGSAP } from "@/components/animations/gsap";
import { Button, Container, Eyebrow } from "@/components/ui";
import { journey, portal } from "@/lib/site";

/**
 * The candidate journey in four numbered steps, on the page's one light ground.
 * On desktop a rule draws across the top of the steps as the section scrolls into view.
 */
export function Journey() {
  const ref = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION, () => {
        gsap.fromTo(
          "[data-rule]",
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 86%", end: "top 42%", scrub: 0.5 } },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section id="journey" className="bg-porcelain py-24 text-midnight lg:py-36">
      <Container>
        <Eyebrow on="light">For candidates</Eyebrow>
        <h2 className="t-display-lg mt-8">Your journey to opportunity.</h2>

        <ol ref={ref} className="relative mt-14 grid gap-x-10 lg:mt-24 lg:grid-cols-4">
          <span aria-hidden="true" data-rule className="absolute inset-x-0 top-0 hidden h-px origin-left bg-midnight lg:block" />
          {journey.map((step, n) => (
            <li key={step.title} className="border-t border-midnight/20 pb-10 pt-7 lg:pb-0 lg:pt-9">
              <span className="t-display-lg block text-champagne-ink">{String(n + 1).padStart(2, "0")}</span>
              <h3 className="t-display-sm mt-6 max-w-[14ch] lg:mt-10">{step.title}</h3>
              <p className="mt-3 max-w-[38ch] text-[15px] leading-relaxed text-midnight/70">{step.description}</p>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-col gap-6 border-t border-midnight/20 pt-8 lg:mt-20 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-[56ch] text-[15px] leading-relaxed text-midnight/70">
            Applying does not guarantee an offer or a visa. Employers make the final selection.
          </p>
          <Button href={portal.register} variant="dark">
            Create Your Profile
          </Button>
        </div>
      </Container>
    </section>
  );
}
