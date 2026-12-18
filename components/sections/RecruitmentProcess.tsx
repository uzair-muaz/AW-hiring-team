"use client";

import { useRef } from "react";
import { DESKTOP_MOTION, TOUCH_MOTION, gsap, useGSAP } from "@/components/animations/gsap";
import { Container, Eyebrow } from "@/components/ui";
import { processSteps } from "@/lib/site";

/** Four stages on one gold line. The line draws with scroll and each stage lights as the line reaches it. */
export function RecruitmentProcess() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const run = (line: string, from: gsap.TweenVars, scrollTrigger: ScrollTrigger.Vars) =>
        gsap
          .timeline({ scrollTrigger, defaults: { ease: "none" } })
          .from(line, { ...from, duration: 1 })
          .from("[data-step]", { opacity: 0.4, duration: 0.3, stagger: 0.25 }, 0);

      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION, () => {
        run("[data-line-h]", { scaleX: 0 }, { trigger: ref.current, start: "top 88%", end: "top 52%", scrub: 0.5 });
      });
      mm.add(TOUCH_MOTION, () => {
        run("[data-line-v]", { scaleY: 0 }, { trigger: ref.current, start: "top 80%", end: "bottom 80%", scrub: 0.5 });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section id="process" className="bg-ivory py-24 text-navy lg:py-36">
      <Container>
        <Eyebrow>How it works</Eyebrow>
        <h2 className="t-display-lg mt-7 max-w-[17ch]">
          A clear path from ambition to <span className="accent-on-light">opportunity.</span>
        </h2>

        <div ref={ref} className="relative mt-16 lg:mt-24">
          <div aria-hidden="true" className="absolute left-0 top-0 hidden h-px w-full bg-navy/15 lg:block">
            <div data-line-h className="h-full w-full origin-left bg-gold-deep" />
          </div>
          <div aria-hidden="true" className="absolute left-0 top-0 h-full w-px bg-navy/15 lg:hidden">
            <div data-line-v className="h-full w-full origin-top bg-gold-deep" />
          </div>

          <ol className="grid gap-14 pl-9 lg:grid-cols-4 lg:gap-10 lg:pl-0 lg:pt-14">
            {processSteps.map((step, i) => (
              <li key={step.title} data-step className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-9 top-3 size-[9px] -translate-x-1/2 rounded-full bg-gold-deep lg:-top-14 lg:left-0 lg:-translate-y-1/2 lg:translate-x-0"
                />
                <span className="font-display text-[72px] italic leading-none text-gold-deep">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-[14px] font-semibold uppercase tracking-[0.2em]">{step.title}</h3>
                <p className="mt-3 max-w-[30ch] text-slate-warm">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-16 max-w-[72ch] border-t border-navy/15 pt-6 text-[14px] text-slate-warm lg:mt-20">
          Every recruitment journey is different. The stages, timing and requirements depend on the position and the
          rules that apply to it.
        </p>
      </Container>
    </section>
  );
}
