import { cn } from "@/lib/cn";

/** Type-only wordmark. Swap for the real logo when one exists. */
export function Wordmark({ className, size = "md" }: { className?: string; size?: "md" | "xl" }) {
  const xl = size === "xl";
  return (
    <span className={cn("inline-flex items-center", xl ? "gap-[0.16em]" : "gap-3", className)}>
      <span className="sr-only">AW-TEAM</span>
      <span aria-hidden="true" className={cn("font-display font-medium leading-none", xl ? "text-[1em]" : "text-[32px]")}>AW</span>
      <span aria-hidden="true" className={cn("bg-champagne", xl ? "h-[0.02em] min-h-px w-[0.5em]" : "h-px w-7")} />
      <span
        aria-hidden="true"
        className={cn(
          "leading-none",
          xl ? "font-display text-[1em] font-normal" : "text-[11px] font-semibold tracking-[0.32em]",
        )}
      >
        {xl ? "Team" : "TEAM"}
      </span>
    </span>
  );
}
