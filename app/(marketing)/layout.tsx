import { SmoothScroll } from "@/components/animations";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

/**
 * Shell for the public marketing pages. The fonts are loaded once in the root layout;
 * the dark editorial styling is scoped to the `.mkt` wrapper, so the portal keeps its own
 * light treatment of the same brand.
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mkt flex-1 bg-midnight text-porcelain">
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[60] focus-visible:bg-champagne focus-visible:px-4 focus-visible:py-3 focus-visible:text-[14px] focus-visible:font-semibold focus-visible:text-midnight"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
