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
import checkOffer from "@/public/images/check-offer.jpg";
import readOffer from "@/public/images/read-offer.jpg";
import employersTop from "@/public/images/employers-top.jpg";

export type SiteImage = { src: StaticImageData; alt: string };

/**
 * AI-generated: never caption anyone in them as a real candidate, client or member of staff.
 * To replace one, save a file with the same name in public/images and update its alt text here.
 */
export const images = {
  hero: { src: hero, alt: "A chef in a black jacket, a site worker in a white hard hat and a hotel receptionist standing together at an arched stone entrance in evening light" },
  dubaiDusk: { src: dubaiDusk, alt: "The Dubai skyline across the water at dusk, with the Burj Khalifa lit" },
  aboutPortrait: { src: aboutPortrait, alt: "A man with a shoulder bag on a terrace above a hillside city at sunrise, looking towards the horizon" },
  aboutKitchen: { src: aboutKitchen, alt: "A cook in chef’s whites plating a dish at the pass of a restaurant kitchen" },
  hotels: { src: hotels, alt: "A front-office manager in a dark suit welcoming a guest at a hotel reception desk" },
  restaurants: { src: restaurants, alt: "A barista in a dark apron pouring milk into a cup at a restaurant counter" },
  housekeeping: { src: housekeeping, alt: "A housekeeper in a dark tunic smoothing the linen of a hotel bed" },
  logistics: { src: logistics, alt: "A warehouse team leader in a high-visibility vest checking stock with a scanner and a tablet" },
  construction: { src: construction, alt: "A site foreman in a hard hat and safety glasses holding rolled drawings on a building site" },
  facilities: { src: facilities, alt: "A maintenance technician in dark overalls turning a valve in a plant room" },
  employers: { src: employers, alt: "A manager with a tablet briefing a chef, a receptionist, a housekeeper and a technician in a hotel courtyard" },
  closing: { src: closing, alt: "A woman with a travel bag on a quiet street of palms and garden walls at first light, looking down the road" },
  checkOffer: { src: checkOffer, alt: "A woman in a dark green jumper at a table at home in the evening, reading a message on her phone" },
  readOffer: { src: readOffer, alt: "A man in a dark shirt at a café table in the evening, reading a printed letter with care" },
  employersTop: { src: employersTop, alt: "A hotel manager in a dark suit and a team member in a charcoal uniform looking at a tablet together in a warmly lit corridor" },
} satisfies Record<string, SiteImage>;
