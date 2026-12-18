import type { SectorIcon as SectorIconName } from "@/lib/site";

/** The same small airliner as the hero map, seen from above and heading up and to the right. */
const PLANE =
  "M12 0C12-1.3 9-1.9 6-1.9L2.2-1.9L-3.2-10.5L-5.8-10.5L-3-1.9L-8-1.9L-10.4-5.2L-12-5.2L-11 0L-12 5.2L-10.4 5.2L-8 1.9L-3 1.9L-5.8 10.5L-3.2 10.5L2.2 1.9L6 1.9C9 1.9 12 1.3 12 0Z";

function Wheel({ cx }: { cx: number }) {
  return (
    <g className="ico-wheel">
      <circle cx={cx} cy={22} r={5.5} />
      <path d={`M${cx - 5.5} 22h11M${cx} 16.5v11`} strokeWidth={0.8} />
    </g>
  );
}

const drawings: Record<SectorIconName, React.ReactNode> = {
  aviation: (
    <>
      <path className="ico-streak" d="M4.5 24.5l4.5-3.8M8.5 28l4.5-3.8" />
      <g className="ico-plane">
        <path d={PLANE} transform="translate(16.5 15.5) rotate(-40) scale(1.05)" />
      </g>
    </>
  ),
  delivery: (
    <g className="ico-bike">
      <Wheel cx={7.5} />
      <Wheel cx={24.5} />
      {/* Frame, seat and handlebar */}
      <path d="M7.5 22H15L12.5 13.5ZM12.5 13.5H21L15 22M21 13.5L24.5 22M21 13.5L20.3 10.5M18.6 10.5H22.4M12.5 13.5L12.2 12M10.4 12H14.2" />
      {/* Cranks and pedals, turning about the bottom bracket */}
      <path className="ico-crank" style={{ transformOrigin: "15px 22px" }} d="M15 18.6V25.4M13.6 18.6H16.4M13.6 25.4H16.4" />
    </g>
  ),
  sports: (
    <g className="ico-lift">
      <path d="M10 16H22" />
      <rect x={7} y={9.5} width={3} height={13} rx={1} />
      <rect x={3.5} y={12} width={3} height={8} rx={1} />
      <rect x={22} y={9.5} width={3} height={13} rx={1} />
      <rect x={25.5} y={12} width={3} height={8} rx={1} />
    </g>
  ),
  arts: (
    <>
      {/* Tragedy, behind */}
      <g className="ico-mask ico-mask-b">
        <path d="M14.5 5h13v7a6.5 6.5 0 0 1-13 0z" />
        <path d="M17.4 8.6q1.1 1.3 2.2 0M22.4 8.6q1.1 1.3 2.2 0" />
        <path className="ico-mouth" d="M18 14.4q3-3.2 6 0" />
      </g>
      {/* Comedy, in front. Filled with the page colour so it covers the corner of the mask behind. */}
      <g className="ico-mask ico-mask-a">
        <path d="M4 12.5h13v7a6.5 6.5 0 0 1-13 0z" fill="var(--color-paper)" />
        <path d="M6.9 16.6q1.1-1.3 2.2 0M11.9 16.6q1.1-1.3 2.2 0" />
        <path className="ico-mouth" d="M7.5 20.4q3 3.2 6 0" />
      </g>
    </>
  ),
};

/**
 * Line icons for the sectors without a photograph, drawn in separate parts so
 * each can move: the plane flies, the bike's wheels and pedals turn, the
 * dumbbell lifts, and the theatre masks nod and swap expressions. The motion
 * is CSS in globals.css and plays while an ancestor carries `data-play`.
 */
export function SectorIcon({ name, className }: { name: SectorIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`sector-ico overflow-visible ${className ?? ""}`}
    >
      {drawings[name]}
    </svg>
  );
}
