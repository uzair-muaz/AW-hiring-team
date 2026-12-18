import { Manrope, Newsreader } from "next/font/google";
import { SmoothScroll } from "@/components/animations";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

/** Headlines. The optical-size axis gives large sizes a finer, display cut. */
const display = Newsreader({
  style: ["normal", "italic"],
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

/**
 * Shell for the public marketing pages. Fonts, colours and smooth scrolling are
 * scoped to the `.mkt` wrapper, so the dashboard, login and register pages keep
 * their own look.
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`mkt ${display.variable} ${body.variable} flex-1 bg-ivory text-navy`}>
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[60] focus-visible:bg-gold focus-visible:px-4 focus-visible:py-3 focus-visible:text-[14px] focus-visible:font-semibold focus-visible:text-navy"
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
