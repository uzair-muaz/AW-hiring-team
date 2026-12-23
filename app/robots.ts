import type { MetadataRoute } from "next";
import { indexing } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";

/** Turns every crawler away while `indexing` is off (lib/site.ts). Once on, only the portal and API stay closed. */
export default function robots(): MetadataRoute.Robots {
  if (!indexing) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  const base = siteUrl();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard/", "/api/", "/reset-password"] },
    ...(base ? { sitemap: `${base}/sitemap.xml` } : {}),
  };
}
