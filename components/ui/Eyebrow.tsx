import { cn } from "@/lib/cn";

/** Small tracked label above a heading. `tone` matches the ground it sits on. */
export function Eyebrow({
  children,
  tone = "light",
  className,
}: {
  children: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-[12px] font-semibold uppercase leading-none tracking-[0.22em]",
        tone === "dark" ? "text-gold" : "text-gold-deep",
        className,
      )}
    >
      <span aria-hidden="true" className={cn("h-px w-8", tone === "dark" ? "bg-gold" : "bg-gold-deep")} />
      {children}
    </p>
  );
}
