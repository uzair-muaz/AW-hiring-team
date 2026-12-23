import Image from "next/image";
import { cn } from "@/lib/cn";
import type { SiteImage } from "@/lib/images";

/**
 * A still photograph with the shared grade. Size the frame through `className`; `zoom` moves it closer while
 * its `.group` is hovered. For one that moves on scroll, use ParallaxImage.
 */
export function Photo({
  image,
  sizes,
  className,
  imageClassName,
  zoom = false,
  priority = false,
}: {
  image: SiteImage;
  sizes: string;
  className?: string;
  imageClassName?: string;
  zoom?: boolean;
  priority?: boolean;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-graphite", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        placeholder="blur"
        priority={priority}
        className={cn("photo object-cover", zoom && "photo-zoom", imageClassName)}
      />
      <div aria-hidden="true" className="photo-grade" />
    </div>
  );
}
