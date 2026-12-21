import Image from "next/image";
import { cn } from "@/lib/cn";
import type { SiteImage } from "@/lib/images";

/**
 * A still photograph in a frame, with the shared grade. Size the frame through `className`
 * (an aspect ratio or a height). `mono` holds the picture near monochrome until its
 * `.group` ancestor is hovered. For a picture that reveals or drifts on scroll, use ParallaxImage.
 */
export function Photo({
  image,
  sizes,
  className,
  imageClassName,
  mono = false,
  priority = false,
}: {
  image: SiteImage;
  sizes: string;
  className?: string;
  imageClassName?: string;
  mono?: boolean;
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
        className={cn("object-cover", mono ? "photo-mono" : "photo", imageClassName)}
      />
      <div aria-hidden="true" className="photo-grade" />
    </div>
  );
}
