"use client";

import { useRef } from "react";
import { MOTION_OK, gsap, useGSAP } from "@/components/animations/gsap";
import { Container, Eyebrow } from "@/components/ui";

/** A circle as a path, so it can be drawn in like every other line. */
const ring = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

type Landmark = {
  country: string;
  city: string;
  /** Main outlines, on a 120 x 160 field with the ground at y = 150. */
  lines: string[];
  /** Secondary detail, drawn fainter. */
  detail?: string[];
  /** Shapes filled with the background so they sit in front of the lines behind them. */
  solid?: string[];
};

/**
 * One well-known building per destination country, as simple line drawings.
 * They are stylised sketches for atmosphere, not accurate elevations, and they
 * say nothing about where offices or employers are.
 */
const landmarks: Landmark[] = [
  {
    country: "UAE",
    city: "Dubai",
    // A stepped needle tower, each setback a little higher on one side than the other.
    lines: ["M44 150V112H48V84H52V58H55V36H57.6V18L60 2L62.4 18V44H65V70H68V96H72V120H76V150"],
    detail: ["M60 20V150", "M20 150V126H34V150", "M86 150V118H100V150", "M90 118V108H96V118"],
  },
  {
    country: "Saudi Arabia",
    city: "Riyadh",
    // A slab tower with a deep curved opening at its top, closed by a bridge.
    lines: ["M40 150V22H80V150", "M43.5 27Q60 138 76.5 27", "M40 27H80"],
    detail: ["M40 96H49.5M70.5 96H80", "M40 122H80", "M16 150V124H30V150", "M90 150V112H104V150"],
  },
  {
    country: "Qatar",
    city: "Doha",
    // A round tower with a domed top, wrapped in a diagonal lattice screen.
    lines: ["M46 150V52Q46 31 60 27Q74 31 74 52V150", "M60 27V8"],
    detail: [
      "M46 62L74 90M46 90L74 118M46 118L74 146M74 62L46 90M74 90L46 118M74 118L46 146",
      "M22 150V130H36V150",
      "M84 150V122H98V150",
    ],
  },
  {
    country: "Bahrain",
    city: "Manama",
    // Two sail-shaped towers leaning apart, joined by three bridges that carry turbines.
    lines: ["M26 150Q30 70 50 18L54 150", "M94 150Q90 70 70 18L66 150", "M51.3 60H68.7M52.2 90H67.8M53.1 120H66.9"],
    solid: [ring(60, 60, 4), ring(60, 90, 4), ring(60, 120, 4)],
  },
  {
    country: "Oman",
    city: "Muscat",
    // A domed prayer hall between two minarets, with a pointed arcade along its base.
    lines: [
      "M26 150V112H94V150",
      "M46 112V100H74V112",
      "M46 100Q43 80 60 66Q77 80 74 100",
      "M60 66V56",
      "M10 150V48H18V150M10 48L14 32L18 48M14 32V25",
      "M102 150V48H110V150M102 48L106 32L110 48M106 32V25",
    ],
    detail: [
      "M8 66H20M8 92H20M100 66H112M100 92H112",
      "M33 150V134Q38 123 43 134V150M55 150V134Q60 123 65 134V150M77 150V134Q82 123 87 134V150",
    ],
  },
  {
    country: "Kuwait",
    city: "Kuwait City",
    // Three slender towers, two of them carrying spheres.
    lines: ["M47 150L52 10L57 150", "M80.5 150L84 40L87.5 150", "M26 150L28 62L30 150"],
    solid: [ring(52, 88, 13), ring(52, 52, 7), ring(84, 96, 10)],
    detail: ["M39.5 88H64.5M45.2 52H58.8M74.2 96H93.8"],
  },
];

/**
 * A short band that puts the destination on the page: six Gulf skylines in
 * gold line, over a faint eight-point star lattice. The lines draw themselves
 * once as the band scrolls into view; with reduced motion they are simply there.
 */
export function Destinations() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // One building after another, each drawn as a whole, so the skyline is up in about two seconds.
        // autoRound off: the offset runs from 1 to 0 and GSAP would otherwise snap it to whole pixels.
        const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 82%", once: true } });
        gsap.utils.toArray<SVGGElement>("[data-landmark]", ref.current).forEach((g, i) => {
          tl.from(g.querySelectorAll("path"), { strokeDashoffset: 1, duration: 1.2, ease: "power2.inOut", autoRound: false }, i * 0.14);
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section id="destinations" className="relative isolate overflow-hidden border-b border-ivory/10 bg-navy py-20 text-ivory lg:py-28">
      <div aria-hidden="true" className="lattice absolute inset-0 -z-10" />
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow tone="dark">Destinations</Eyebrow>
            <h2 className="t-display-lg mt-7">
              Opportunity across the <span className="accent-on-dark">Gulf.</span>
            </h2>
          </div>
          <p className="t-lead max-w-[38ch] text-ivory/75 lg:pb-2">
            The six Gulf states are where our focus is, with more destinations beyond them.
          </p>
        </div>

        <div ref={ref} className="mt-12 grid grid-cols-3 gap-y-10 lg:mt-16 lg:grid-cols-6">
          {landmarks.map((landmark) => (
            <figure key={landmark.country} className="flex flex-col">
              <svg
                viewBox="0 0 120 151"
                preserveAspectRatio="xMidYMax meet"
                role="img"
                aria-label={`Line drawing of a landmark building in ${landmark.city}, ${landmark.country}`}
                fill="none"
                stroke="var(--color-gold)"
                strokeWidth={1.15}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-[118px] w-full sm:h-[150px] lg:h-[204px]"
              >
                <g data-landmark>
                  {landmark.lines.map((d) => (
                    <path key={d} d={d} pathLength={1} strokeDasharray={1} />
                  ))}
                  {landmark.solid?.map((d) => <path key={d} d={d} pathLength={1} strokeDasharray={1} fill="var(--color-navy)" />)}
                  {landmark.detail?.map((d) => <path key={d} d={d} pathLength={1} strokeDasharray={1} strokeOpacity={0.45} />)}
                </g>
              </svg>
              {/* The ground line runs unbroken under all six. */}
              <figcaption className="border-t border-gold/40 pt-4">
                <span className="block text-[11px] font-semibold uppercase leading-none tracking-[0.18em] text-ivory sm:text-[12px] sm:tracking-[0.2em]">
                  {landmark.country}
                </span>
                <span className="mt-2 block font-display text-[15px] italic leading-none text-ivory/60 sm:text-[17px]">{landmark.city}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
