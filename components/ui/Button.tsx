import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "dark" | "outline-dark";

const variants: Record<Variant, string> = {
  /** The main action: champagne, on any dark ground. */
  primary: "bg-champagne text-midnight hover:bg-champagne-hover",
  /** The second action on a dark ground. */
  outline: "border border-porcelain/35 text-porcelain hover:border-porcelain hover:bg-porcelain hover:text-midnight",
  /** The main action on the porcelain ground. */
  dark: "bg-midnight text-porcelain hover:bg-graphite",
  /** The second action on the porcelain ground. */
  "outline-dark": "border border-midnight/35 text-midnight hover:border-midnight hover:bg-midnight hover:text-porcelain",
};

/**
 * The one button style on the site: square corners, tracked capitals, an arrow that steps on hover.
 * Renders a Next.js link for internal routes and a plain anchor for in-page anchors, mailto and tel links.
 */
export function Button({
  href,
  children,
  variant = "primary",
  arrow = true,
  size = "md",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  arrow?: boolean;
  /** `sm` is the compact size used in the navigation bar. */
  size?: "md" | "sm";
  className?: string;
}) {
  const classes = cn(
    "group/btn inline-flex items-center justify-center gap-3 whitespace-nowrap text-[12.5px] font-semibold uppercase tracking-[0.14em]",
    size === "sm" ? "h-11 px-5" : "h-[54px] px-7",
    "transition-[background-color,color,border-color,transform] duration-200 ease-out active:scale-[0.97]",
    variants[variant],
    className,
  );
  const content = (
    <>
      {children}
      {arrow ? (
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-300 ease-expo group-hover/btn:translate-x-1"
          strokeWidth={1.5}
        />
      ) : null}
    </>
  );
  return href.startsWith("/") ? (
    <Link href={href} className={classes}>
      {content}
    </Link>
  ) : (
    <a href={href} className={classes}>
      {content}
    </a>
  );
}
