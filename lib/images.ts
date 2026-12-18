import type { StaticImageData } from "next/image";
import hero from "@/public/images/hero.jpg";
import mission from "@/public/images/mission.jpg";
import construction from "@/public/images/construction.jpg";
import hospitality from "@/public/images/hospitality.jpg";
import healthcare from "@/public/images/healthcare.jpg";
import logistics from "@/public/images/logistics.jpg";
import trades from "@/public/images/trades.jpg";
import facilities from "@/public/images/facilities.jpg";
import candidates from "@/public/images/candidates.jpg";
import employers from "@/public/images/employers.jpg";
import closing from "@/public/images/closing.jpg";

export type SiteImage = { src: StaticImageData; alt: string };

/**
 * Every file here is a STAND-IN (public-domain stock) until the final set is
 * generated from images/prompts.json. Replace a file in public/images with the
 * same name and update its alt text below to describe the new picture.
 */
export const images = {
  hero: { src: hero, alt: "Travellers in silhouette at an airport gate as the sun sets behind an aircraft on the apron" },
  mission: { src: mission, alt: "A professional reading a tablet beside floor-to-ceiling windows overlooking a city" },
  construction: { src: construction, alt: "Two site engineers in high-visibility vests going over construction drawings together" },
  hospitality: { src: hospitality, alt: "Chefs at work on the line of a restaurant kitchen under pendant lamps" },
  healthcare: { src: healthcare, alt: "Three medical staff in scrubs examining an X-ray together" },
  logistics: { src: logistics, alt: "Stacked shipping containers in a port yard" },
  trades: { src: trades, alt: "Electrician wiring a distribution board" },
  facilities: { src: facilities, alt: "Hands pouring tea from a white teapot into a small cup over a wooden tray" },
  candidates: { src: candidates, alt: "Smiling man in a navy polo shirt seated at a desk with his arms folded" },
  employers: { src: employers, alt: "Businessman in a tan blazer seated at the head of a boardroom table" },
  closing: { src: closing, alt: "Aircraft wing above the clouds at sunset" },
} satisfies Record<string, SiteImage>;
