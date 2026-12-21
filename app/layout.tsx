import type { Metadata } from "next";
import "./globals.css";
import { body, display } from "@/lib/fonts";
import { site } from "@/lib/site";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: `${site.name} portal`,
  description: `Candidate and recruitment portal for ${site.fullName}`,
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
