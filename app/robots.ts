import type { MetadataRoute } from "next";
import { indexing } from "@/lib/site";

/**
 * robots.txt. While `indexing` is off (see lib/site.ts) every crawler is turned away from the
 * whole site. Once it is on, the public pages are open and the portal and the API stay closed.
 */
export default function robots(): MetadataRoute.Robots {
  if (!indexing) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return { rules: { userAgent: "*", allow: "/", disallow: ["/dashboard/", "/api/"] } };
}
