import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** Inline call to action: tracked label, drawn underline, arrow that steps on hover. */
export function TextLink({
  href,
  children,
  tone = "light",
  className,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  const classes = cn(
    "group/tl inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em]",
    tone === "dark" ? "text-ivory" : "text-navy",
    className,
  );
  const content = (
    <>
      <span className="link-draw pb-1 group-hover/tl:[background-size:100%_1px]">{children}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 transition-transform duration-300 ease-expo group-hover/tl:-translate-y-0.5 group-hover/tl:translate-x-0.5"
        strokeWidth={1.75}
      />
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
