"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/cn";
import { DESKTOP_MOTION, EASE, MOTION_OK, gsap, useGSAP } from "./gsap";

/**
 * A photograph in a fixed frame. On arrival the frame opens from its top edge
 * while the picture eases back from a slight zoom. On desktop the picture then
 * drifts a few percent inside the frame as the page scrolls.
 * Give the frame its size through `className` (an aspect ratio or a height).
 */
export function ParallaxImage({
  src,
  alt,
  sizes,
  className,
  imageClassName,
  reveal = true,
  parallax = true,
  develop = false,
  grade = true,
}: {
  src: StaticImageData;
  alt: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
  /** Open the frame with a mask when it enters the viewport. */
  reveal?: boolean;
  /** Drift the picture inside its frame on desktop. */
  parallax?: boolean;
  /** Arrive like a print in the developer tray: dark and almost colourless, then the full picture. */
  develop?: boolean;
  /** Apply the shared photo grade. Turn off for a picture whose own colour is the point. */
  grade?: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const trigger = { trigger: frame.current, start: "top 85%", once: true };
        if (reveal) {
          gsap.from(frame.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: EASE, scrollTrigger: trigger });
          gsap.from(inner.current, { scale: 1.15, duration: 1.5, ease: EASE, scrollTrigger: trigger });
        }
        if (develop) {
          gsap.from(inner.current, {
            filter: "saturate(0.15) brightness(0.5) contrast(1.05)",
            scale: 1.06,
            clearProps: "filter",
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { trigger: frame.current, start: "top 70%", once: true },
          });
        }
      });
      mm.add(DESKTOP_MOTION, () => {
        if (!parallax) return;
        gsap.fromTo(
          inner.current,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={cn("relative overflow-hidden", className)}>
      <div ref={inner} className={cn("absolute inset-x-0", parallax ? "-inset-y-[7%]" : "inset-y-0")}>
        <Image src={src} alt={alt} fill sizes={sizes} placeholder="blur" className={cn("object-cover", grade && "photo", imageClassName)} />
        {grade ? <div aria-hidden="true" className="photo-grade" /> : null}
      </div>
    </div>
  );
}
