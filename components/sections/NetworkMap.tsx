import { markets } from "@/lib/site";
import { NetworkMapStage } from "./NetworkMapStage";
import { EAST_AFRICA, MAP_HEIGHT, MAP_LAND, MAP_WIDTH, MIDDLE_EAST, project } from "./network-map-data";

const VIEWBOX = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`;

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
  KEN: { label: "Kenya", at: [36.8, -1.3], dx: 0, dy: 40, anchor: "middle" },
  UGA: { label: "Uganda", at: [32.6, 0.3], dx: -20, dy: 6, anchor: "end" },
  RWA: { label: "Rwanda", at: [30.0, -1.95], dx: -20, dy: 2, anchor: "end" },
  BDI: { label: "Burundi", at: [29.9, -3.4], dx: -20, dy: 18, anchor: "end" },
  COD: { label: "DR Congo", at: [22.0, -4.5], dx: 0, dy: 40, anchor: "middle" },
  TZA: { label: "Tanzania", at: [35.7, -6.2], dx: 0, dy: 40, anchor: "middle" },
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
 * The itineraries the loop draws from. All of them end in the current market; some make a
 * connection inside Africa first, the rest fly direct, so the loop can follow a connecting
 * flight with a direct one from somewhere else. They are a visual motif, not a claim about
 * offices, real air routes or specific vacancies. `bow` is how far the long leg curves out
 * over the ocean. With reduced motion only the first three are shown, so keep those apart.
 */
const TRIPS: Array<{ stops: string[]; bow: number }> = [
  { stops: ["KEN", HUB], bow: 0.2 },
  { stops: ["UGA", HUB], bow: 0.11 },
  { stops: ["TZA", HUB], bow: 0.27 },
  { stops: ["RWA", "KEN", HUB], bow: 0.16 },
  { stops: ["COD", "UGA", HUB], bow: 0.07 },
  { stops: ["BDI", "TZA", HUB], bow: 0.31 },
  { stops: ["RWA", HUB], bow: 0.05 },
  { stops: ["COD", HUB], bow: 0.02 },
  { stops: ["BDI", HUB], bow: 0.15 },
  { stops: ["TZA", "KEN", HUB], bow: 0.24 },
  { stops: ["UGA", "KEN", HUB], bow: 0.13 },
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
const halo = { stroke: "var(--color-midnight)", strokeWidth: 6, strokeLinejoin: "round", paintOrder: "stroke" } as const;
/** Map text is sized in map units. The map is drawn much smaller on phones, so it gets larger type there. */
const labelSize = "text-[30px] lg:text-[19px]";

type LabelSpot = { x: number; y: number; anchor?: "start" | "end" };

/** A two-line annotation set in the sea or over faded land. Phones and desktop get their own position and size. */
function RegionLabel({ kicker, name, delay, phone, desktop }: { kicker: string; name: string; delay: number; phone: LabelSpot; desktop: LabelSpot }) {
  const sets = [
    { spot: phone, show: "lg:hidden", kickerSize: "text-[27px]", nameSize: "text-[64px]" },
    { spot: desktop, show: "hidden lg:block", kickerSize: "text-[16px]", nameSize: "text-[46px]" },
  ];
  return (
    <g className="map-in" style={i(delay)}>
      {sets.map(({ spot: at, show, kickerSize, nameSize }) => (
        <g key={show} className={show} textAnchor={at.anchor ?? "start"}>
          <text x={at.x} y={at.y} fill="var(--color-champagne)" fontWeight={600} letterSpacing="0.2em" className={`font-body ${kickerSize}`}>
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
 * The geographic network: Africa and the Gulf on one map. The current market is drawn in
 * champagne with a ringed marker and is where every route ends; the future markets are outlined
 * with a broken line and a hollow marker, and no route reaches them. Small planes leave the
 * origin countries at irregular moments, each drawing its route ahead of it. The sequencing
 * lives in NetworkMapStage; this file is the drawing. The still map and the moving layer are
 * separate SVGs so a flight only repaints a few small shapes. Without JavaScript the map is
 * shown lit and still; with reduced motion three routes are drawn too.
 */
export function NetworkMap() {
  const frame = "absolute inset-0 size-full";
  const active = [
    ...EAST_AFRICA.map((country) => ({ ...country, region: "origin" as const })),
    ...MIDDLE_EAST.filter((country) => currentIds.has(country.id)).map((country) => ({ ...country, region: "destination" as const })),
  ];
  const future = MIDDLE_EAST.filter((country) => !currentIds.has(country.id));

  return (
    <NetworkMapStage>
      <svg
        viewBox={VIEWBOX}
        role="img"
        aria-label={`Map of Africa and the Arabian Peninsula. Illustrative routes run from ${origins
          .map((stop) => stop.label)
          .join(", ")} to the ${hub.label}, the current focus. ${marketSpots
          .filter((stop) => stop.id !== HUB)
          .map((stop) => stop.label)
          .join(", ")} are marked as future markets.`}
        className={frame}
      >
        <defs>
          <radialGradient id="net-map-fade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(590 575) scale(500 540)">
            <stop offset="0.4" stopColor="#fff" />
            <stop offset="0.74" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="net-map-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT}>
            <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#net-map-fade)" />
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
          name="Africa"
          delay={4}
          phone={{ x: project(44.5, -5.5)[0], y: project(44.5, -5.5)[1] }}
          desktop={{ x: project(45.5, -4.5)[0], y: project(45.5, -4.5)[1] }}
        />
        <RegionLabel
          kicker="OPPORTUNITY IN"
          name="The Middle East"
          delay={8}
          phone={{ x: 1060, y: 44, anchor: "end" }}
          desktop={{ x: 1064, y: 70, anchor: "end" }}
        />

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
                  fontWeight={now ? 700 : 600}
                  letterSpacing="0.16em"
                  className={`font-body uppercase ${labelSize}`}
                  {...halo}
                >
                  {stop.label}
                </text>
                {/* Desktop only: on a phone this would run off the map, and the legend beside the map says it. */}
                {now ? (
                  <text
                    x={stop.x + stop.dx}
                    y={stop.y + stop.dy}
                    dy="1.5em"
                    textAnchor={stop.anchor}
                    fill="var(--color-champagne)"
                    fontWeight={600}
                    letterSpacing="0.16em"
                    className="hidden font-body text-[14px] uppercase lg:block"
                    {...halo}
                  >
                    Current focus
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
            <g key={trip.ids.join("-")} data-trip={trip.ids.join(",")} className="net-trip">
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
              <text
                data-label
                x={stop.x + stop.dx}
                y={stop.y + stop.dy}
                textAnchor={stop.anchor}
                opacity={0}
                fill="var(--color-porcelain)"
                fontWeight={700}
                letterSpacing="0.16em"
                className={`font-body uppercase ${labelSize}`}
                {...halo}
              >
                {stop.label}
              </text>
            </g>
          ))}
          {/* The hub's marker and name are always on the map above; here it only needs the landing pulse. */}
          <g data-stop={hub.id} className="net-stop">
            <g data-dot />
            <circle data-pulse cx={hub.x} cy={hub.y} r={13} opacity={0} fill="none" stroke="var(--color-champagne)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
            <g data-label />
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
