import Link from "next/link";

/** A link on the public site: Next.js for pages, a plain anchor for anything with a "#" so it scrolls. */
export function SiteLink({ href, ...props }: React.ComponentProps<"a"> & { href: string }) {
  return href.startsWith("/") && !href.includes("#") ? <Link href={href} {...props} /> : <a href={href} {...props} />;
}
