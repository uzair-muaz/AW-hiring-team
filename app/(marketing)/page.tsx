import type { Metadata } from "next";
import {
  AudiencePaths,
  Destinations,
  FinalCTA,
  Hero,
  Industries,
  Mission,
  PortalPreview,
  RecruitmentProcess,
  RoleLevels,
  TrustStrip,
  WhyUs,
} from "@/components/sections";
import { regions, site } from "@/lib/site";

const title = `${site.fullName} | ${site.tagline}`;

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title,
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    title,
    description: site.description,
    images: [{ url: "/images/hero.jpg", width: 960, height: 720, alt: "An airport gate at sunset" }],
  },
  twitter: { card: "summary_large_image", title, description: site.description, images: ["/images/hero.jpg"] },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "EmploymentAgency",
  name: site.fullName,
  alternateName: site.name,
  slogan: site.slogan,
  description: site.description,
  areaServed: [regions.origin, regions.destination].map((name) => ({ "@type": "Place", name })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <Hero />
      <TrustStrip />
      <Mission />
      <Destinations />
      <RoleLevels />
      <Industries />
      <AudiencePaths />
      <RecruitmentProcess />
      <WhyUs />
      <PortalPreview />
      <FinalCTA />
    </>
  );
}
