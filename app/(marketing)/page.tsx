import type { Metadata } from "next";
import {
  About,
  Employers,
  Faq,
  FinalCTA,
  Hero,
  Industries,
  Journey,
  Network,
  Opportunities,
  Responsible,
  Stories,
} from "@/components/sections";
import { images } from "@/lib/images";
import { corridor, site } from "@/lib/site";

const title = `${site.fullName} | ${site.tagline}`;
/**
 * The address link previews are built on. Set NEXT_PUBLIC_SITE_URL to choose it. On Vercel it is
 * left to the project's production domain, which Vercel supplies without the "https://".
 */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);

const share = { url: images.hero.src.src, width: images.hero.src.width, height: images.hero.src.height, alt: images.hero.alt };

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { absolute: title },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, title, description: site.description, images: [share] },
  twitter: { card: "summary_large_image", title, description: site.description, images: [share.url] },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "EmploymentAgency",
  name: site.fullName,
  alternateName: site.name,
  slogan: site.slogan,
  description: site.description,
  areaServed: [corridor.origin, corridor.destination].map((name) => ({ "@type": "Place", name })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <Hero />
      <About />
      <Network />
      <Industries />
      <Opportunities />
      <Journey />
      <Stories />
      <Employers />
      <Responsible />
      <Faq />
      <FinalCTA />
    </>
  );
}
