"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The single reveal curve used across the site. */
export const EASE = "expo.out";
/** Motion is allowed at all. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Desktop-only effects: pinning and parallax. */
export const DESKTOP_MOTION = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
/** Phones and tablets, motion allowed. */
export const TOUCH_MOTION = "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, useGSAP };
