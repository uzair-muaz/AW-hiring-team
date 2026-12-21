import { cn } from "@/lib/cn";

/** Small champagne label that names a section. `on` is the ground it sits on. */
export function Eyebrow({
  children,
  on = "dark",
  className,
}: {
  children: React.ReactNode;
  on?: "dark" | "light";
  className?: string;
}) {
  return <p className={cn("t-label", on === "dark" ? "text-champagne" : "text-champagne-ink", className)}>{children}</p>;
}
