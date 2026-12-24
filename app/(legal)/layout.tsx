import Link from "next/link";
import { Button, Container, Wordmark } from "@/components/ui";
import { contact, legalLinks, portal, site } from "@/lib/site";

const quiet = "link-draw inline-flex min-h-11 items-center text-[13.5px] font-medium text-porcelain/80 transition-colors duration-200 hover:text-porcelain";

/** Shell for the legal pages: the landing page's identity with a short header and footer, so the reading stays in front. */
export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mkt flex flex-1 flex-col bg-midnight text-porcelain">
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[60] focus-visible:bg-champagne focus-visible:px-4 focus-visible:py-3 focus-visible:text-[14px] focus-visible:font-semibold focus-visible:text-midnight"
      >
        Skip to content
      </a>
      <header className="border-b border-line">
        <Container className="flex h-20 items-center justify-between gap-6">
          <Link href="/" className="flex min-h-11 items-center">
            <Wordmark />
            <span className="sr-only">, back to the home page</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-6">
            <Link href="/" className={`${quiet} max-sm:hidden`}>
              Back to the site
            </Link>
            <Button href={portal.signIn} size="sm" arrow={false}>
              Sign in
            </Button>
          </div>
        </Container>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-line">
        <Container className="flex flex-col gap-4 py-8 text-[13px] text-stone sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.year} {site.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-7">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="link-draw inline-flex min-h-11 items-center transition-colors duration-200 hover:text-porcelain">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={`mailto:${contact.email}`} className="link-draw inline-flex min-h-11 items-center transition-colors duration-200 hover:text-porcelain">
                {contact.email}
              </a>
            </li>
          </ul>
        </Container>
      </footer>
    </div>
  );
}
