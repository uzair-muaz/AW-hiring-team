import { SOCIAL_PATHS, type SocialName } from "./social-paths";

/** Brand glyph, sized by the caller through `className`. Decorative: label the link, not the icon. */
export function SocialIcon({ name, className }: { name: SocialName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={SOCIAL_PATHS[name]} />
    </svg>
  );
}
