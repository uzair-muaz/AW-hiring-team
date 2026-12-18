import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "gold" | "outline-light" | "outline-dark" | "navy";

const variants: Record<Variant, string> = {
  gold: "bg-gold text-navy hover:bg-[#d6bc8b]",
  navy: "bg-navy text-ivory hover:bg-navy-2",
  "outline-light": "border border-ivory/40 text-ivory hover:border-ivory hover:bg-ivory hover:text-navy",
  "outline-dark": "border border-navy/30 text-navy hover:border-navy hover:bg-navy hover:text-ivory",
};

/**
 * The one button style on the site. Renders a Next.js link for internal routes
 * and a plain anchor for in-page anchors, mailto and tel links.
 */
export function Button({
  href,
  children,
  variant = "gold",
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
    "group/btn inline-flex items-center justify-center gap-3 whitespace-nowrap text-[13px] font-semibold uppercase tracking-[0.12em]",
    size === "sm" ? "h-11 px-5" : "h-[52px] px-7",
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
          strokeWidth={1.75}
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
