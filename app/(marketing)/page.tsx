import type { Metadata } from "next";
import {
  About,
  CheckOffer,
  Faq,
  FinalCTA,
  Hero,
  Industries,
  Network,
  NoFees,
  Opportunities,
  Paths,
  Process,
  Proposition,
  Responsible,
  Stories,
} from "@/components/sections";
import { images } from "@/lib/images";
import { markets, originCountries, site } from "@/lib/site";

const title = `${site.fullName} | ${site.tagline}`;
const share = { url: images.hero.src.src, width: images.hero.src.width, height: images.hero.src.height, alt: images.hero.alt };

export const metadata: Metadata = {
  title: { absolute: title },
  description: site.description,
  alternates: { canonical: "/" },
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
  areaServed: [...originCountries, ...markets.filter((market) => market.status === "current").map((market) => market.country)].map((name) => ({ "@type": "Country", name })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <Hero />
      <Proposition />
      <About />
      <Network />
      <Industries />
      <NoFees />
      <Opportunities />
      <Paths />
      <Process />
      <Stories />
      <Responsible />
      <CheckOffer />
      <Faq />
      <FinalCTA />
    </>
  );
}
