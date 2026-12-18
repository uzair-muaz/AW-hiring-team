import { HeroMapStage } from "./HeroMapStage";
import { EAST_AFRICA, MAP_HEIGHT, MAP_LAND, MAP_WIDTH, MIDDLE_EAST, project } from "./network-map-data";

const VIEWBOX = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`;

/** Region fill at rest. The loop in HeroMapStage dims and relights it. */
const LIT = "#2b4a79";

type Stop = {
  label: string;
  region: "origin" | "destination";
  /** Where the dot sits, as [longitude, latitude]. */
  at: [number, number];
  /** Label offset from the dot in map units, and which way the text runs. */
  dx: number;
  dy: number;
  anchor: "start" | "middle" | "end";
};

/**
 * The twelve places a flight can touch: the countries named in the client
 * brief. Keys match the shapes in network-map-data (plus BHR). The label
 * offsets are chosen so that all twelve can be on screen at once without
 * touching each other.
 */
const STOPS: Record<string, Stop> = {
  KEN: { label: "Kenya", region: "origin", at: [36.8, -1.3], dx: 0, dy: 40, anchor: "middle" },
  UGA: { label: "Uganda", region: "origin", at: [32.6, 0.3], dx: -20, dy: 6, anchor: "end" },
  RWA: { label: "Rwanda", region: "origin", at: [30.0, -1.95], dx: -20, dy: 2, anchor: "end" },
  BDI: { label: "Burundi", region: "origin", at: [29.9, -3.4], dx: -20, dy: 18, anchor: "end" },
  COD: { label: "DR Congo", region: "origin", at: [22.0, -4.5], dx: 0, dy: 40, anchor: "middle" },
  TZA: { label: "Tanzania", region: "origin", at: [35.7, -6.2], dx: 0, dy: 40, anchor: "middle" },
  KWT: { label: "Kuwait", region: "destination", at: [47.7, 29.3], dx: -20, dy: 6, anchor: "end" },
  SAU: { label: "Saudi Arabia", region: "destination", at: [46.7, 24.7], dx: -22, dy: 6, anchor: "end" },
  BHR: { label: "Bahrain", region: "destination", at: [50.55, 26.05], dx: 0, dy: -24, anchor: "middle" },
  QAT: { label: "Qatar", region: "destination", at: [51.5, 25.3], dx: 0, dy: 40, anchor: "middle" },
  ARE: { label: "UAE", region: "destination", at: [55.3, 25.2], dx: 20, dy: 6, anchor: "start" },
  OMN: { label: "Oman", region: "destination", at: [57.6, 22.6], dx: 0, dy: 44, anchor: "middle" },
};

/**
 * The itineraries the loop draws from. Some make a connection (a second leg),
 * the rest fly direct, and every origin country has at least one of each, so
 * the loop can follow a connecting flight with a direct one from somewhere else.
 * They are a visual motif, not a claim about offices, real air routes or
 * specific vacancies. `bow` is how far the long leg curves out over the ocean.
 * With reduced motion only the first three are shown, so keep those apart.
 */
const TRIPS: Array<{ stops: string[]; bow: number }> = [
  { stops: ["KEN", "ARE", "QAT"], bow: 0.2 },
  { stops: ["UGA", "SAU", "KWT"], bow: 0.16 },
  { stops: ["TZA", "OMN", "ARE"], bow: 0.22 },
  { stops: ["RWA", "KEN", "BHR"], bow: 0.18 },
  { stops: ["COD", "UGA", "QAT"], bow: 0.15 },
  { stops: ["BDI", "TZA", "KWT"], bow: 0.17 },
  { stops: ["KEN", "SAU"], bow: 0.14 },
  { stops: ["UGA", "BHR"], bow: 0.19 },
  { stops: ["RWA", "OMN"], bow: 0.21 },
  { stops: ["TZA", "QAT"], bow: 0.18 },
  { stops: ["COD", "ARE"], bow: 0.12 },
  { stops: ["BDI", "SAU"], bow: 0.2 },
  { stops: ["KEN", "KWT"], bow: 0.17 },
  { stops: ["UGA", "ARE"], bow: 0.13 },
  { stops: ["TZA", "BHR"], bow: 0.2 },
];

const stops = Object.entries(STOPS).map(([id, stop]) => {
  const [x, y] = project(...stop.at);
  return { id, ...stop, x, y };
});
const spot = Object.fromEntries(stops.map((stop) => [stop.id, stop]));

/** One curved leg between two stops. Short hops curve more, so they still read as a flight. */
function arc(from: string, to: string, bow: number) {
  const a = spot[from];
  const b = spot[to];
  const k = Math.hypot(b.x - a.x, b.y - a.y) < 220 ? 0.32 : bow;
  const cx = (a.x + b.x) / 2 - (b.y - a.y) * k;
  const cy = (a.y + b.y) / 2 + (b.x - a.x) * k;
  return `M${a.x} ${a.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`;
}

const trips = TRIPS.map(({ stops: ids, bow }) => ({
  ids,
  legs: ids.slice(1).map((to, n) => arc(ids[n], to, bow)),
}));

const [bahrainX, bahrainY] = project(...STOPS.BHR.at);

/** Every tenth meridian and parallel, as a faint atlas grid. */
const graticule = [
  ...Array.from({ length: Math.ceil(MAP_WIDTH / 200) }, (_, n) => `M${n * 200 + 40} 0V${MAP_HEIGHT}`),
  ...Array.from({ length: Math.ceil(MAP_HEIGHT / 200) }, (_, n) => `M0 ${n * 200 + 160}H${MAP_WIDTH}`),
].join("");

/** A small airliner seen from above, nose pointing along +x, centred on 0,0. */
const PLANE =
  "M12 0C12-1.3 9-1.9 6-1.9L2.2-1.9L-3.2-10.5L-5.8-10.5L-3-1.9L-8-1.9L-10.4-5.2L-12-5.2L-11 0L-12 5.2L-10.4 5.2L-8 1.9L-3 1.9L-5.8 10.5L-3.2 10.5L2.2 1.9L6 1.9C9 1.9 12 1.3 12 0Z";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

type LabelSpot = { x: number; y: number; anchor?: "start" | "end" };

/**
 * A two-line annotation set in the sea or over faded land. Phones and desktop
 * frame the map differently, so each gets its own position and size.
 */
function RegionLabel({ kicker, name, delay, phone, desktop }: { kicker: string; name: string; delay: number; phone: LabelSpot; desktop: LabelSpot }) {
  const sets = [
    { spot: phone, show: "lg:hidden", kickerSize: "text-[27px]", nameSize: "text-[60px]" },
    { spot: desktop, show: "hidden lg:block", kickerSize: "text-[14px]", nameSize: "text-[40px]" },
  ];
  return (
    <g className="map-in" style={i(delay)}>
      {sets.map(({ spot, show, kickerSize, nameSize }) => (
        <g key={show} className={show} textAnchor={spot.anchor ?? "start"}>
          <text x={spot.x} y={spot.y} fill="var(--color-gold)" fontWeight={600} letterSpacing="0.2em" className={`font-body ${kickerSize}`}>
            {kicker}
          </text>
          <text x={spot.x} y={spot.y} dy="1.16em" fill="var(--color-ivory)" className={`font-display ${nameSize}`}>
            {name}
          </text>
        </g>
      ))}
    </g>
  );
}

/** The country name that appears beside a dot while a flight is using it. */
function StopLabel({ stop }: { stop: (typeof stops)[number] }) {
  return (
    <text
      data-label
      x={stop.x + stop.dx}
      y={stop.y + stop.dy}
      textAnchor={stop.anchor}
      opacity={0}
      fill="var(--color-ivory)"
      stroke="var(--color-navy)"
      strokeWidth={6}
      strokeLinejoin="round"
      paintOrder="stroke"
      fontWeight={700}
      letterSpacing="0.16em"
      className="font-body text-[28px] uppercase lg:text-[17px]"
    >
      {stop.label}
    </text>
  );
}

/**
 * The hero visual: East Africa and the Gulf on one map. East Africa lights up,
 * then small planes take off at irregular moments. Each route line draws out
 * ahead of its plane, the plane follows it, and the Middle East lights up as
 * the first one lands. Most flights make a connection before they finish. The sequencing
 * lives in HeroMapStage; this file is the drawing. The still map and the moving
 * layer are separate SVGs so a flight only repaints a few small shapes. Without
 * JavaScript the map is shown lit and still; with reduced motion the routes are
 * drawn too.
 *
 * Desktop: sits on the right, behind the text column. Phones and tablets: its
 * own block under the text, sized by the screen width.
 */
export function HeroMap() {
  const frame =
    "absolute left-1/2 top-0 w-[min(104vw,620px)] max-w-none -translate-x-1/2 lg:left-[72%] lg:top-[14%] lg:h-[74%] lg:w-auto xl:left-[68%] xl:top-[6.5%] xl:h-[94%]";

  return (
    <HeroMapStage>
      <svg
        viewBox={VIEWBOX}
        role="img"
        aria-label="Map of East Africa and the Arabian Peninsula. A plane flies illustrative routes from Tanzania, Kenya, Uganda, Rwanda, Burundi and DR Congo to the UAE, Saudi Arabia, Qatar, Bahrain, Oman and Kuwait."
        className={frame}
      >
        <defs>
          <radialGradient id="hero-map-fade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(590 575) scale(490 530)">
            <stop offset="0.4" stopColor="#fff" />
            <stop offset="0.74" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="hero-map-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT}>
            <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#hero-map-fade)" />
          </mask>
        </defs>

        <g mask="url(#hero-map-mask)" className="map-in" style={i(0)}>
          <path d={graticule} fill="none" stroke="var(--color-ivory)" strokeOpacity={0.08} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          <path d={MAP_LAND} fill="#15284a" stroke="#15284a" strokeWidth={0.8} />
        </g>

        {[
          { key: "origin", shapes: EAST_AFRICA },
          { key: "destination", shapes: MIDDLE_EAST },
        ].map(({ key, shapes }, r) => (
          <g
            key={key}
            data-region={key}
            className="map-in"
            style={i(2 + r * 3)}
            fill={LIT}
            stroke="var(--color-gold)"
            strokeOpacity={0.6}
            strokeWidth={0.8}
            strokeLinejoin="round"
          >
            {shapes.map((country) => (
              <path key={country.id} data-country={country.id} d={country.d} vectorEffect="non-scaling-stroke" />
            ))}
            {key === "destination" ? <circle data-country="BHR" cx={bahrainX} cy={bahrainY} r={6} vectorEffect="non-scaling-stroke" /> : null}
          </g>
        ))}

        <RegionLabel
          kicker="TALENT FROM"
          name="East Africa"
          delay={4}
          phone={{ x: project(44.5, -5.5)[0], y: project(44.5, -5.5)[1] }}
          desktop={{ x: project(45.5, -4.5)[0], y: project(45.5, -4.5)[1] }}
        />
        <RegionLabel
          kicker="OPPORTUNITY ACROSS"
          name="The Middle East"
          delay={8}
          phone={{ x: 1040, y: 44, anchor: "end" }}
          desktop={{ x: 1044, y: 82, anchor: "end" }}
        />
      </svg>

      <svg viewBox={VIEWBOX} aria-hidden="true" className={`${frame} will-change-transform`}>
        <g>
          {trips.map((trip) => (
            <g key={trip.ids.join("-")} data-trip={trip.ids.join(",")} className="hero-trip">
              {trip.legs.map((d) => (
                <path
                  key={d}
                  data-leg
                  d={d}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={0}
                  fill="none"
                  stroke="var(--color-gold)"
                  strokeOpacity={0.35}
                  strokeLinecap="round"
                  // Width is in map units, set per breakpoint. (non-scaling-stroke would measure the dash in
                  // screen pixels and the line would not stop where the plane is.)
                  className="[stroke-width:3.4px] lg:[stroke-width:1.8px]"
                />
              ))}
            </g>
          ))}
        </g>
        <g>
          {stops.map((stop) => (
            <g key={stop.id} data-stop={stop.id} className="hero-stop">
              {stop.region === "origin" ? (
                <circle data-dot cx={stop.x} cy={stop.y} r={5} fill="var(--color-gold)" />
              ) : (
                <g data-dot>
                  <circle cx={stop.x} cy={stop.y} r={9} fill="var(--color-navy)" stroke="var(--color-gold)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
                  <circle cx={stop.x} cy={stop.y} r={3.2} fill="var(--color-gold)" />
                </g>
              )}
              <circle data-pulse cx={stop.x} cy={stop.y} r={9} opacity={0} fill="none" stroke="var(--color-gold)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
              <StopLabel stop={stop} />
            </g>
          ))}
        </g>
        {[0, 1, 2].map((n) => (
          <g key={n} data-plane opacity={0}>
            <path d={PLANE} className="scale-[2.5] lg:scale-[1.45]" fill="var(--color-ivory)" stroke="var(--color-navy)" strokeWidth={0.6} strokeLinejoin="round" />
          </g>
        ))}
      </svg>

      <p
        className="map-in absolute bottom-0 left-6 right-24 z-20 flex min-h-11 items-center text-[12px] leading-snug text-mist md:left-10 lg:bottom-9 lg:left-auto lg:right-[7.5rem]"
        style={i(10)}
      >
        Routes are illustrative and do not show office locations.
      </p>
    </HeroMapStage>
  );
}
