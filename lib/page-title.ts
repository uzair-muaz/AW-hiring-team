import type { Metadata } from "next";
import { site } from "@/lib/site";

/**
 * A portal page's name for the browser tab, as in "Find jobs | AW-TEAM".
 *
 * It is a default with a template, not a plain string: a plain string in a layout stops the root
 * layout's template from reaching the pages nested below it, and their tabs would lose the site name.
 */
export function pageTitle(name: string): Metadata["title"] {
  return { default: name, template: `%s | ${site.name}` };
}
