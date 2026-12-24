"use client";

import { useRef } from "react";
import { MOTION_OK, gsap, useGSAP } from "@/components/animations/gsap";
import { cn } from "@/lib/cn";
import { markets } from "@/lib/site";

/** A circle as a path, so it can be drawn in like every other line. */
const ring = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

type Landmark = {
  /** Main outlines, on a 120 x 151 field with the ground at y = 150. */
  lines: string[];
  /** Secondary detail, drawn fainter. */
  detail?: string[];
  /** Shapes filled with the background so they sit in front of the lines behind them. */
  solid?: string[];
};

/** One building per destination market, keyed by market id. Stylised, not accurate elevations. */
const landmarks: Record<string, Landmark> = {
  // Dubai: a stepped needle tower, each setback a little higher on one side than the other.
  ARE: {
    lines: ["M44 150V112H48V84H52V58H55V36H57.6V18L60 2L62.4 18V44H65V70H68V96H72V120H76V150"],
    detail: ["M60 20V150", "M20 150V126H34V150", "M86 150V118H100V150", "M90 118V108H96V118"],
  },
  // Riyadh: a slab tower with a deep curved opening at its top, closed by a bridge.
  SAU: {
    lines: ["M40 150V22H80V150", "M43.5 27Q60 138 76.5 27", "M40 27H80"],
    detail: ["M40 96H49.5M70.5 96H80", "M40 122H80", "M16 150V124H30V150", "M90 150V112H104V150"],
  },
  // Doha: a round tower with a domed top, wrapped in a diagonal lattice screen.
  QAT: {
    lines: ["M46 150V52Q46 31 60 27Q74 31 74 52V150", "M60 27V8"],
    detail: [
      "M46 62L74 90M46 90L74 118M46 118L74 146M74 62L46 90M74 90L46 118M74 118L46 146",
      "M22 150V130H36V150",
      "M84 150V122H98V150",
    ],
  },
  // Muscat: a domed prayer hall between two minarets, with a pointed arcade along its base.
  OMN: {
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
  // Manama: two sail-shaped towers leaning apart, joined by three bridges that carry turbines.
  BHR: {
    lines: ["M26 150Q30 70 50 18L54 150", "M94 150Q90 70 70 18L66 150", "M51.3 60H68.7M52.2 90H67.8M53.1 120H66.9"],
    solid: [ring(60, 60, 4), ring(60, 90, 4), ring(60, 120, 4)],
  },
  // Kuwait City: three slender towers, two of them carrying spheres.
  KWT: {
    lines: ["M47 150L52 10L57 150", "M80.5 150L84 40L87.5 150", "M26 150L28 62L30 150"],
    solid: [ring(52, 88, 13), ring(52, 52, 7), ring(84, 96, 10)],
    detail: ["M39.5 88H64.5M45.2 52H58.8M74.2 96H93.8"],
  },
};

/**
 * The destination markets as a skyline: the current one in champagne, future ones in grey, each labelled.
 * Phones show the current one only: the list beside the map names the rest.
 */
export function Markets() {
  const ref = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // One building after another, each drawn as a whole, so the skyline is up in about two seconds.
        // autoRound off: the offset runs from 1 to 0 and GSAP would otherwise snap it to whole pixels.
        const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 84%", once: true } });
        gsap.utils.toArray<SVGGElement>("[data-landmark]", ref.current).forEach((g, i) => {
          tl.from(g.querySelectorAll("path"), { strokeDashoffset: 1, duration: 1.2, ease: "power2.inOut", autoRound: false }, i * 0.14);
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <ul ref={ref} className="grid grid-cols-3 gap-y-12 sm:grid-cols-5 lg:grid-cols-7 lg:grid-rows-[auto_auto] lg:gap-y-0">
      {markets.map((market) => {
        const drawing = landmarks[market.id];
        const now = market.status === "current";
        return (
          <li key={market.id} className={cn("flex flex-col lg:row-span-2 lg:grid lg:grid-rows-subgrid", now ? "col-span-3 sm:col-span-5 lg:col-span-2" : "max-sm:hidden")}>
            {drawing ? (
              <svg
                viewBox="0 0 120 151"
                preserveAspectRatio="xMidYMax meet"
                role="img"
                aria-label={`Line drawing of a landmark building in ${market.place.split(" · ")[0]}, ${market.country}`}
                fill="none"
                stroke={now ? "var(--color-champagne)" : "var(--color-stone)"}
                strokeOpacity={now ? 1 : 0.5}
                strokeWidth={1.15}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={now ? "h-[220px] w-full sm:h-[260px] lg:h-[300px]" : "h-[100px] w-full self-end sm:h-[130px] lg:h-[140px]"}
              >
                <g data-landmark>
                  {drawing.lines.map((d) => (
                    <path key={d} d={d} pathLength={1} strokeDasharray={1} />
                  ))}
                  {drawing.solid?.map((d) => <path key={d} d={d} pathLength={1} strokeDasharray={1} fill="var(--color-midnight)" />)}
                  {drawing.detail?.map((d) => <path key={d} d={d} pathLength={1} strokeDasharray={1} strokeOpacity={0.45} />)}
                </g>
              </svg>
            ) : null}
            {/* The ground line runs unbroken under all six. */}
            <div className={cn("border-t pt-4", now ? "border-champagne" : "border-line")}>
              <p className={cn("font-semibold uppercase leading-tight tracking-[0.16em]", now ? "text-[13px] text-porcelain sm:text-[14px]" : "text-[11px] text-stone sm:text-[12px]")}>{market.country}</p>
              <p className={cn("mt-1.5 font-display leading-tight", now ? "text-[26px] text-champagne sm:text-[30px]" : "text-[16px] text-stone sm:text-[18px]")}>{market.place}</p>
              <p className={cn("mt-3 text-[10px] font-semibold uppercase leading-none tracking-[0.18em] sm:text-[11px]", now ? "text-champagne" : "text-stone/80")}>
                {now ? "Current focus" : "Future market"}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
