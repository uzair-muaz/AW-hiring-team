import type { Metadata } from "next";
import { site } from "@/lib/site";

/**
 * A portal page's browser-tab name, as in "Find jobs | AW-TEAM". A plain string in a layout would stop the
 * root template from reaching nested pages, so this returns a default with a template.
 */
export function pageTitle(name: string): Metadata["title"] {
  return { default: name, template: `%s | ${site.name}` };
}
