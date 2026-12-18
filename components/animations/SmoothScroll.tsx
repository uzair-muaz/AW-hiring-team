"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "./gsap";

/**
 * Smooth wheel scrolling on desktop pointers only, driven by GSAP's ticker so
 * ScrollTrigger stays in sync. Touch devices and reduced-motion users keep
 * native scrolling. Renders nothing.
 */
export function SmoothScroll() {
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => {});
    window.addEventListener("load", refresh);

    const allow = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    const start = () => {
      if (lenis || !allow.matches) return;
      lenis = new Lenis({ anchors: true, lerp: 0.11 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };
    const stop = () => {
      if (!lenis) return;
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
    };
    const onChange = () => (allow.matches ? start() : stop());

    start();
    allow.addEventListener("change", onChange);
    return () => {
      allow.removeEventListener("change", onChange);
      window.removeEventListener("load", refresh);
      stop();
    };
  }, []);

  return null;
}
