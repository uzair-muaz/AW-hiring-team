import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** Inline call to action: tracked label, drawn underline, arrow that steps on hover. `on` is the ground it sits on. */
export function TextLink({
  href,
  children,
  on = "dark",
  className,
}: {
  href: string;
  children: React.ReactNode;
  on?: "dark" | "light";
  className?: string;
}) {
  const classes = cn(
    "group/tl inline-flex min-h-11 items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.14em]",
    on === "dark" ? "text-porcelain" : "text-midnight",
    className,
  );
  const content = (
    <>
      <span className="link-draw pb-1 group-hover/tl:[background-size:100%_1px]">{children}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 transition-transform duration-300 ease-expo group-hover/tl:-translate-y-0.5 group-hover/tl:translate-x-0.5"
        strokeWidth={1.5}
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
