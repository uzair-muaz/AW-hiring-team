"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";
import { MOTION_OK, gsap, useGSAP } from "./gsap";

/**
 * A statement that lights up word by word as it crosses the screen and dims
 * again on the way back up. Words listed in `accent` are set in the gold italic.
 * At rest, and under reduced motion, the whole line is fully legible.
 */
export function ScrollText({
  text,
  accent = [],
  tone = "light",
  as: Tag = "h2",
  className,
}: {
  text: string;
  accent?: string[];
  tone?: "light" | "dark";
  as?: "h2" | "h3" | "p";
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          el.querySelectorAll("[data-word]"),
          { opacity: 0.3 },
          {
            opacity: 1,
            stagger: 0.12,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 82%", end: "top 38%", scrub: 0.4 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const words = text.split(" ");
  return (
    <Tag ref={ref as React.Ref<HTMLHeadingElement & HTMLParagraphElement>} className={className}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span
            data-word
            className={cn(accent.includes(word) && (tone === "dark" ? "accent-on-dark" : "accent-on-light"))}
          >
            {word}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
