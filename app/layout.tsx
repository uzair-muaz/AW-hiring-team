import type { Metadata } from "next";
import "./globals.css";
import { body, display } from "@/lib/fonts";
import { indexing, site } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";
import { Providers } from "./providers";

const base = siteUrl();

export const metadata: Metadata = {
  // What link previews and canonical addresses are built on. See lib/site-url.ts.
  metadataBase: base ? new URL(base) : undefined,
  title: { default: `${site.name} portal`, template: `%s | ${site.name}` },
  description: `Candidate and recruitment portal for ${site.fullName}`,
  // Inherited by every page. See `indexing` in lib/site.ts.
  robots: indexing
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
