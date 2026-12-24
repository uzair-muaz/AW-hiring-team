import { markets } from "@/lib/site";
import { NetworkMapStage } from "./NetworkMapStage";
import { EAST_AFRICA, MAP_HEIGHT, MAP_LAND, MAP_WIDTH, MIDDLE_EAST, project } from "./network-map-data";

/** The part of the map in view, in map units: East Africa to the Gulf. The stage has the same proportions. */
const VIEW = { x: 290, y: 40, width: 830, height: 980 };
const VIEWBOX = `${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`;

/** Resting tint of an active country. The loop in NetworkMapStage dims and relights it. */
const LIT = { fillOpacity: 0.2, strokeOpacity: 0.45 };

type Stop = {
  label: string;
  /** Where the dot sits, as [longitude, latitude]. */
  at: [number, number];
  /** Label offset from the dot in map units, and which way the text runs. */
  dx: number;
  dy: number;
  anchor: "start" | "middle" | "end";
};

/** Where routes start: the countries in lib/site.ts `originCountries`. Keys match the shapes in network-map-data. */
const ORIGINS: Record<string, Stop> = {
  KEN: { label: "Kenya", at: [37.6, 0.2], dx: 20, dy: 6, anchor: "start" },
  UGA: { label: "Uganda", at: [32.6, 1.1], dx: -20, dy: 6, anchor: "end" },
  TZA: { label: "Tanzania", at: [35.0, -6.2], dx: 0, dy: 42, anchor: "middle" },
};

/** Where each destination market is marked, and where its name sits so that none of them touch. */
const MARKET_SPOTS: Record<string, Omit<Stop, "label"> & { label: string }> = {
  ARE: { label: "UAE", at: [55.3, 25.2], dx: 22, dy: -6, anchor: "start" },
  KWT: { label: "Kuwait", at: [47.7, 29.3], dx: -18, dy: 6, anchor: "end" },
  SAU: { label: "Saudi Arabia", at: [46.7, 24.7], dx: -18, dy: 6, anchor: "end" },
  BHR: { label: "Bahrain", at: [50.55, 26.05], dx: 0, dy: -22, anchor: "middle" },
  QAT: { label: "Qatar", at: [51.5, 25.3], dx: 0, dy: 38, anchor: "middle" },
  OMN: { label: "Oman", at: [57.6, 22.6], dx: 0, dy: 42, anchor: "middle" },
};

const currentIds = new Set(markets.filter((market) => market.status === "current").map((market) => market.id));
/** Every route ends at the current market. */
const HUB = markets.find((market) => market.status === "current")?.id ?? "ARE";

/**
 * The routes the loop picks from: a motif, not real air routes or offices. All end in the current market.
 * `bow` is how far the long leg curves. Reduced motion shows only the first three, so keep those apart.
 */
const TRIPS: Array<{ stops: string[]; bow: number }> = [
  { stops: ["KEN", HUB], bow: 0.2 },
  { stops: ["UGA", HUB], bow: 0.09 },
  { stops: ["TZA", HUB], bow: 0.27 },
  { stops: ["UGA", "KEN", HUB], bow: 0.13 },
  { stops: ["TZA", "KEN", HUB], bow: 0.24 },
  { stops: ["KEN", HUB], bow: 0.3 },
  { stops: ["UGA", HUB], bow: 0.03 },
  { stops: ["TZA", HUB], bow: 0.34 },
];

const place = <T extends Stop>(id: string, stop: T) => {
  const [x, y] = project(...stop.at);
  return { id, ...stop, x, y };
};
const origins = Object.entries(ORIGINS).map(([id, stop]) => place(id, stop));
const marketSpots = Object.entries(MARKET_SPOTS).map(([id, stop]) => place(id, stop));
const hub = marketSpots.find((stop) => stop.id === HUB)!;
const spot = Object.fromEntries([...origins, hub].map((stop) => [stop.id, stop]));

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

/** Every tenth meridian and parallel, as a faint atlas grid. */
const graticule = [
  ...Array.from({ length: Math.ceil(MAP_WIDTH / 200) }, (_, n) => `M${n * 200 + 40} 0V${MAP_HEIGHT}`),
  ...Array.from({ length: Math.ceil(MAP_HEIGHT / 200) }, (_, n) => `M0 ${n * 200 + 160}H${MAP_WIDTH}`),
].join("");

/** A small airliner seen from above, nose pointing along +x, centred on 0,0. */
const PLANE =
  "M12 0C12-1.3 9-1.9 6-1.9L2.2-1.9L-3.2-10.5L-5.8-10.5L-3-1.9L-8-1.9L-10.4-5.2L-12-5.2L-11 0L-12 5.2L-10.4 5.2L-8 1.9L-3 1.9L-5.8 10.5L-3.2 10.5L2.2 1.9L6 1.9C9 1.9 12 1.3 12 0Z";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

/** Text on the map carries a halo in the ground colour, so it stays legible over lines and land. */
const halo = { stroke: "var(--color-midnight)", strokeLinejoin: "round", paintOrder: "stroke" } as const;
/**
 * Map text is sized in map units. The map is drawn much smaller on phones, so it gets larger type there, and
 * plain sentence case in a lighter weight: bold capitals crowd the Gulf at that size.
 */
const labelText =
  "font-body text-[30px] tracking-[0.02em] [stroke-width:4px] sm:text-[21px] lg:text-[19px] lg:uppercase lg:tracking-[0.16em] lg:[stroke-width:6px]";

type LabelSpot = { x: number; y: number; anchor?: "start" | "end" };

/** A two-line annotation set in the sea or over faded land. Phones and desktop get their own position and size. */
function RegionLabel({ kicker, name, delay, phone, desktop }: { kicker: string; name: string; delay: number; phone: LabelSpot; desktop: LabelSpot }) {
  const sets = [
    { spot: phone, show: "lg:hidden", kickerSize: "text-[24px] font-medium sm:text-[18px]", nameSize: "text-[56px] sm:text-[48px]" },
    { spot: desktop, show: "hidden lg:block", kickerSize: "text-[16px] font-semibold", nameSize: "text-[46px]" },
  ];
  return (
    <g className="map-in" style={i(delay)}>
      {sets.map(({ spot: at, show, kickerSize, nameSize }) => (
        <g key={show} className={show} textAnchor={at.anchor ?? "start"}>
          <text x={at.x} y={at.y} fill="var(--color-champagne)" letterSpacing="0.2em" className={`font-body ${kickerSize}`}>
            {kicker}
          </text>
          <text x={at.x} y={at.y} dy="1.1em" fill="var(--color-porcelain)" className={`font-display ${nameSize}`}>
            {name}
          </text>
        </g>
      ))}
    </g>
  );
}

/**
 * The map of Africa and the Gulf. This file is the drawing; NetworkMapStage moves it. The still map and
 * the moving layer are separate SVGs, so a flight repaints only a few small shapes.
 */
export function NetworkMap() {
  const frame = "absolute inset-0 size-full";
  const active = [
    ...EAST_AFRICA.filter((country) => country.id in ORIGINS).map((country) => ({ ...country, region: "origin" as const })),
    ...MIDDLE_EAST.filter((country) => currentIds.has(country.id)).map((country) => ({ ...country, region: "destination" as const })),
  ];
  const future = MIDDLE_EAST.filter((country) => !currentIds.has(country.id));

  return (
    <NetworkMapStage>
      <svg
        viewBox={VIEWBOX}
        role="img"
        aria-label={`Map of East Africa and the Arabian Peninsula. Illustrative routes run from ${origins
          .map((stop) => stop.label)
          .join(", ")} to Dubai and Abu Dhabi in the ${hub.label}. ${marketSpots
          .filter((stop) => stop.id !== HUB)
          .map((stop) => stop.label)
          .join(", ")} are marked as future markets.`}
        className={frame}
      >
        <defs>
          {/* Fades all four edges of the view, so the map has no frame. */}
          {[
            { id: "net-map-x", x2: 1, y2: 0 },
            { id: "net-map-y", x2: 0, y2: 1 },
          ].map((fade) => (
            <linearGradient key={fade.id} id={fade.id} x1={0} y1={0} x2={fade.x2} y2={fade.y2}>
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.2" stopColor="#fff" />
              <stop offset="0.84" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          ))}
          <mask id="net-map-rows" maskUnits="userSpaceOnUse" x={VIEW.x} y={VIEW.y} width={VIEW.width} height={VIEW.height}>
            <rect {...VIEW} fill="url(#net-map-y)" />
          </mask>
          <mask id="net-map-mask" maskUnits="userSpaceOnUse" x={VIEW.x} y={VIEW.y} width={VIEW.width} height={VIEW.height}>
            <rect {...VIEW} fill="url(#net-map-x)" mask="url(#net-map-rows)" />
          </mask>
        </defs>

        <g mask="url(#net-map-mask)" className="map-in" style={i(0)}>
          <path d={graticule} fill="none" stroke="var(--color-porcelain)" strokeOpacity={0.06} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          <path d={MAP_LAND} fill="var(--color-graphite)" stroke="var(--color-graphite)" strokeWidth={0.8} />
        </g>

        {/* Future markets: outlined, never lit, never flown to. */}
        <g className="map-in" style={i(3)} fill="var(--color-stone)" fillOpacity={0.05} stroke="var(--color-stone)" strokeOpacity={0.6} strokeWidth={1} strokeDasharray="3 5" strokeLinejoin="round">
          {future.map((country) => (
            <path key={country.id} d={country.d} vectorEffect="non-scaling-stroke" />
          ))}
        </g>

        {(["origin", "destination"] as const).map((region, r) => (
          <g
            key={region}
            data-region={region}
            className="map-in"
            style={i(2 + r * 3)}
            fill={region === "origin" ? "var(--color-stone)" : "var(--color-champagne)"}
            stroke="var(--color-champagne)"
            strokeWidth={0.9}
            strokeLinejoin="round"
            {...LIT}
          >
            {active
              .filter((country) => country.region === region)
              .map((country) => (
                <path key={country.id} data-country={country.id} d={country.d} vectorEffect="non-scaling-stroke" />
              ))}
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
          kicker="WORK IN"
          name="The Emirates"
          delay={8}
          phone={{ x: 1100, y: 84, anchor: "end" }}
          desktop={{ x: 1100, y: 90, anchor: "end" }}
        />

        {/* Origin names stay on the map; the loop only adds to their dots. */}
        <g className="map-in" style={i(4)}>
          {origins.map((stop) => (
            <g key={stop.id}>
              <circle cx={stop.x} cy={stop.y} r={4} fill="var(--color-champagne)" />
              <text
                x={stop.x + stop.dx}
                y={stop.y + stop.dy}
                textAnchor={stop.anchor}
                fill="var(--color-porcelain)"
                className={`${labelText} font-medium lg:font-bold`}
                {...halo}
              >
                {stop.label}
              </text>
            </g>
          ))}
        </g>

        {/* Market markers and names: a ringed champagne dot for the current focus, hollow dots for the rest. */}
        <g className="map-in" style={i(6)}>
          {marketSpots.map((stop) => {
            const now = stop.id === HUB;
            return (
              <g key={stop.id}>
                {now ? (
                  <>
                    <circle cx={stop.x} cy={stop.y} r={13} fill="var(--color-midnight)" stroke="var(--color-champagne)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
                    <circle cx={stop.x} cy={stop.y} r={5} fill="var(--color-champagne)" />
                  </>
                ) : (
                  <circle cx={stop.x} cy={stop.y} r={5.5} fill="var(--color-midnight)" stroke="var(--color-stone)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
                )}
                <text
                  x={stop.x + stop.dx}
                  y={stop.y + stop.dy}
                  textAnchor={stop.anchor}
                  fill={now ? "var(--color-porcelain)" : "var(--color-stone)"}
                  className={`${labelText} ${now ? "font-medium lg:font-bold" : "font-normal lg:font-semibold"}`}
                  {...halo}
                >
                  {stop.label}
                </text>
                {/* On a phone there is no room for these, and the list above the map names both. */}
                {now ? (
                  <text x={stop.x + stop.dx} y={stop.y + stop.dy + 8} textAnchor={stop.anchor} fill="var(--color-champagne)" fontWeight={600} className="hidden font-body text-[17px] [stroke-width:6px] lg:block" {...halo}>
                    {["Dubai", "Abu Dhabi"].map((city, n) => (
                      <tspan key={city} x={stop.x + stop.dx} dy={n === 0 ? "1.1em" : "1.25em"}>
                        {city}
                      </tspan>
                    ))}
                  </text>
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>

      <svg viewBox={VIEWBOX} aria-hidden="true" className={`${frame} will-change-transform`}>
        <g>
          {trips.map((trip) => (
            <g key={trip.legs.join()} data-trip={trip.ids.join(",")} className="net-trip">
              {trip.legs.map((d) => (
                <path
                  key={d}
                  data-leg
                  d={d}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={0}
                  fill="none"
                  stroke="var(--color-champagne)"
                  strokeOpacity={0.4}
                  strokeLinecap="round"
                  // Width is in map units, set per breakpoint. (non-scaling-stroke would measure the dash in
                  // screen pixels and the line would not stop where the plane is.)
                  className="[stroke-width:3.4px] lg:[stroke-width:2px]"
                />
              ))}
            </g>
          ))}
        </g>
        <g>
          {origins.map((stop) => (
            <g key={stop.id} data-stop={stop.id} className="net-stop">
              <circle data-dot cx={stop.x} cy={stop.y} r={5} fill="var(--color-champagne)" />
              <circle data-pulse cx={stop.x} cy={stop.y} r={9} opacity={0} fill="none" stroke="var(--color-champagne)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
            </g>
          ))}
          {/* The hub's marker and name are always on the map above; here it only needs the landing pulse. */}
          <g data-stop={hub.id} className="net-stop">
            <g data-dot />
            <circle data-pulse cx={hub.x} cy={hub.y} r={13} opacity={0} fill="none" stroke="var(--color-champagne)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          </g>
        </g>
        {[0, 1, 2].map((n) => (
          <g key={n} data-plane opacity={0}>
            <path d={PLANE} className="scale-[2.5] lg:scale-[1.6]" fill="var(--color-porcelain)" stroke="var(--color-midnight)" strokeWidth={0.6} strokeLinejoin="round" />
          </g>
        ))}
      </svg>
    </NetworkMapStage>
  );
}
