import type { Metadata } from "next";
import Link from "next/link";
import { Button, Container, Wordmark } from "@/components/ui";
import { portal } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found" };

/** Shown for any address the site does not have, public or inside the portal. */
export default function NotFound() {
  return (
    <div className="mkt flex min-h-dvh flex-1 flex-col bg-midnight text-porcelain">
      <header className="border-b border-line">
        <Container className="flex h-20 items-center">
          <Link href="/" className="flex min-h-11 items-center">
            <Wordmark />
            <span className="sr-only">, back to the home page</span>
          </Link>
        </Container>
      </header>
      <main className="flex flex-1 items-center">
        <Container className="py-20">
          <p className="t-label text-champagne">Error 404</p>
          <h1 className="t-display-xl mt-8 max-w-[12ch]">
            This page is <em className="accent">not here.</em>
          </h1>
          <p className="t-lead mt-8 max-w-[46ch] text-stone">
            The address may be mistyped, or the page may have moved. A role that has closed can also end up here.
          </p>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Button href="/">Back to the home page</Button>
            <Button href={portal.signIn} variant="outline" arrow={false}>
              Go to the portal
            </Button>
          </div>
        </Container>
      </main>
    </div>
  );
}
