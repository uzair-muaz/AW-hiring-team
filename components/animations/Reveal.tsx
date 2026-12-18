"use client";

import { useRef } from "react";
import { EASE, MOTION_OK, gsap, useGSAP } from "./gsap";

/**
 * Plays once when the block scrolls into view: a short rise and fade.
 * With `stagger`, direct children animate one after another instead of the block.
 * Without JavaScript or with reduced motion the content is simply visible.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  stagger,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(stagger ? Array.from(el.children) : el, {
          y,
          autoAlpha: 0,
          duration: 0.9,
          delay,
          stagger: stagger ?? 0,
          ease: EASE,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
