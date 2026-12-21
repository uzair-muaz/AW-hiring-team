import type { StaticImageData } from "next/image";
import hero from "@/public/images/hero.jpg";
import dubaiDusk from "@/public/images/dubai-dusk.jpg";
import aboutPortrait from "@/public/images/about-portrait.jpg";
import aboutKitchen from "@/public/images/about-kitchen.jpg";
import hotels from "@/public/images/hotels.jpg";
import restaurants from "@/public/images/restaurants.jpg";
import housekeeping from "@/public/images/housekeeping.jpg";
import logistics from "@/public/images/logistics.jpg";
import construction from "@/public/images/construction.jpg";
import facilities from "@/public/images/facilities.jpg";
import employers from "@/public/images/employers.jpg";
import closing from "@/public/images/closing.jpg";

export type SiteImage = { src: StaticImageData; alt: string };

/**
 * Every file here is a STAND-IN: a free-licence stock photograph, not a picture of AW's own
 * candidates, clients or premises. Sources are listed in images/README.md. To replace one, drop a
 * file with the same name into public/images and update its alt text below to describe the new picture.
 */
export const images = {
  hero: { src: hero, alt: "A chef in a dark uniform at the stove of a professional kitchen, a pan flaming beside her" },
  dubaiDusk: { src: dubaiDusk, alt: "The Dubai skyline in silhouette across the water at dusk" },
  aboutPortrait: { src: aboutPortrait, alt: "Portrait of a worker in a hard hat and work shirt, looking into the camera" },
  aboutKitchen: { src: aboutKitchen, alt: "A cook in whites and a hair net working at the pass of a commercial kitchen" },
  hotels: { src: hotels, alt: "The reception desk of a hotel lobby, with dark shelving and a carved screen behind it" },
  restaurants: { src: restaurants, alt: "A bartender in an apron smiling behind the counter of a bar" },
  housekeeping: { src: housekeeping, alt: "A housekeeper in a dark uniform making up a hotel bed" },
  logistics: { src: logistics, alt: "A warehouse worker in a high-visibility vest carrying a box between stacks of cartons" },
  construction: { src: construction, alt: "A construction worker in a hard hat and harness beside steel reinforcement on a building site" },
  facilities: { src: facilities, alt: "A member of staff sweeping the floor of a darkened hall" },
  employers: { src: employers, alt: "Four site workers in matching blue uniforms and sun hats talking together on a building site" },
  closing: { src: closing, alt: "The Dubai skyline at sunset, reflected in the water" },
} satisfies Record<string, SiteImage>;
