"use client";

import { useEffect, useRef, useState } from "react";

/** Long enough for the slowest icon animation to finish. */
const PLAY_MS = 1400;

/**
 * One sector in the icon row. Plays its icon's animation once when a mouse
 * enters it, and always lets it finish, so leaving early never snaps the icon
 * back. Phones have no hover, so there it plays once as the row scrolls into
 * view, each cell a beat after the one before.
 */
export function SectorCell({ index, className, children }: { index: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [playing, setPlaying] = useState(false);

  const play = () => {
    if (timer.current) return;
    setPlaying(true);
    timer.current = setTimeout(() => {
      setPlaying(false);
      timer.current = null;
    }, PLAY_MS);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: none)").matches) return;
    let wait: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        wait = setTimeout(play, 250 + index * 220);
      },
      { threshold: 0.7 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimeout(wait);
    };
  }, [index]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  return (
    <div
      ref={ref}
      data-play={playing || undefined}
      onPointerEnter={(event) => event.pointerType !== "touch" && play()}
      className={className}
    >
      {children}
    </div>
  );
}
