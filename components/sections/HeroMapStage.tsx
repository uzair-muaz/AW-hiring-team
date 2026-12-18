"use client";

import { useEffect, useRef, useState } from "react";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { Pause, Play } from "lucide-react";
import { MOTION_OK, gsap, useGSAP } from "@/components/animations/gsap";

gsap.registerPlugin(MotionPathPlugin);

/** Region states. `LIT` matches the markup, which is what shows with reduced motion. `DIM` is repeated in globals.css as the loop's starting state. */
const DIM = { fill: "#182a49", strokeOpacity: 0.28 };
const LIT = { fill: "#2b4a79", strokeOpacity: 0.6 };
const ACTIVE = { fill: "#4672b1", strokeOpacity: 1 };

/** Flight speed in map units per second, and the shortest and longest a single leg may take. */
const SPEED = 290;
const LEG_SECONDS: [number, number] = [0.9, 2.4];
/** How long a plane waits at a connection before its next leg. */
const LAYOVER = 0.5;
/** Seconds between take-offs: picked at random in this range, so the next plane leaves while the last is in mid-air. */
const GAP: [number, number] = [0.8, 1.6];
/** How many of the latest trips are kept out of the draw, so the same route does not come straight back. */
const RECENT = 3;
/** Map units between two departure points: closer than NEAR is too close to fly together, APART or more counts as fully apart. */
const NEAR = 60;
const APART = 240;
/** After this many other take-offs a trip counts as having waited as long as it can. */
const WAIT = 10;

type Trip = { stops: string[]; legs: SVGPathElement[]; direct: boolean };

/**
 * Runs the hero map's loop. The regions light up once and stay lit: East
 * Africa first, then the Middle East as the first plane approaches it. From
 * then on flights run continuously, up to three in the air together.
 *
 * For each flight the departure country brightens and is named, the route
 * line draws out ahead, and the plane follows it. The arrival country
 * brightens as the plane lands. Some flights then make a connection to a
 * second stop. When the journey is over its line is wound in behind the
 * plane and its stops fade, so the map never fills up. Two flights may land
 * in the same country, but no two use the same East African country at once.
 *
 * The next flight leaves while the last one is still in mid-air, and it is
 * chosen to look different from what is already flying: from a country well
 * away from the ones in use, direct if the last one connects (and the other
 * way round), and never a second hop inside East Africa while one is under
 * way. The gap between take-offs and the length of each leg vary, so planes
 * do not start or land in step.
 *
 * The loop pauses while the hero is off screen, and visitors get a pause
 * button because it runs for as long as the page is open. With reduced motion
 * nothing here runs and the map stays still.
 */
export function HeroMapStage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const loop = useRef<gsap.core.Timeline | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const root = ref.current;
        if (!root) return;
        const all = gsap.utils.toArray<SVGElement>("[data-country]", root);
        const origin = gsap.utils.toArray<SVGElement>("[data-region='origin'] [data-country]", root);
        const destination = gsap.utils.toArray<SVGElement>("[data-region='destination'] [data-country]", root);
        const destinationIds = new Set(destination.map((el) => el.dataset.country));
        const planes = gsap.utils.toArray<SVGGElement>("[data-plane]", root);
        const trips: Trip[] = gsap.utils.toArray<SVGGElement>("[data-trip]", root).map((el) => {
          const legs = Array.from(el.querySelectorAll<SVGPathElement>("[data-leg]"));
          return { stops: (el.dataset.trip ?? "").split(","), legs, direct: legs.length === 1 };
        });
        // Where each stop sits on the map, read off the ends of the legs.
        const where = new Map<string, DOMPoint>();
        trips.forEach((trip) =>
          trip.legs.forEach((leg, n) => {
            where.set(trip.stops[n], leg.getPointAtLength(0));
            where.set(trip.stops[n + 1], leg.getPointAtLength(leg.getTotalLength()));
          }),
        );
        const apart = (a: string, b: string) => {
          const p = where.get(a);
          const q = where.get(b);
          return p && q ? Math.hypot(p.x - q.x, p.y - q.y) : 0;
        };
        const country = (id: string) => root.querySelector<SVGElement>(`[data-country="${id}"]`);
        const part = (id: string, name: "dot" | "pulse" | "label") => root.querySelector<SVGElement>(`[data-stop="${id}"] [data-${name}]`);

        // The markup is the still version (routes drawn, dots shown). Reset it for the loop.
        const animated = root.querySelectorAll("[data-leg], [data-dot], [data-label]");
        gsap.set(animated, { autoAlpha: 0 });
        gsap.set(root.querySelectorAll("[data-leg]"), { strokeOpacity: 0.8 });
        gsap.set(root.querySelectorAll(".hero-trip, .hero-stop"), { opacity: 1 });

        // Everything hangs off one timeline, so pausing it pauses flights and the take-off clock alike.
        const master = gsap.timeline({ autoRemoveChildren: true });
        // A placeholder that never finishes, so the timeline stays open between flights.
        master.to({}, { duration: 1e7 }, 0);
        const later = (seconds: number, fn: () => void) => master.call(fn, undefined, master.time() + seconds);
        const free = [...planes];
        const busy = new Set<string>();
        const flying = new Set<Trip>();
        const recent: Trip[] = [];
        // The take-off count at which each trip last flew, so the ones that have waited longest come up next.
        const flownAt = new Map<Trip, number>();
        let takeOffs = 0;
        let middleEastLit = false;

        /** Start a tween now, on the master timeline, so the pause button holds it too. */
        const play = (tween: gsap.core.Tween) => void master.add(tween, master.time());
        // How many flights are using each stop. Two flights may share a destination, so a stop is
        // only brought to life by the first to need it and only put away by the last to leave.
        const holds = new Map<string, number>();

        /** A stop comes alive: its country brightens, its dot pops in, its name appears. */
        const arrive = (id: string, landing: boolean) => {
          const count = holds.get(id) ?? 0;
          holds.set(id, count + 1);
          if (count === 0) {
            play(gsap.to(country(id), { ...ACTIVE, duration: 0.4, ease: "power2.out", overwrite: true }));
            play(
              gsap.fromTo(
                part(id, "dot"),
                { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%" },
                { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2.2)", overwrite: true },
              ),
            );
            play(gsap.to(part(id, "label"), { autoAlpha: 1, duration: 0.35, delay: 0.05, overwrite: true }));
          }
          if (landing) {
            play(
              gsap.fromTo(
                part(id, "pulse"),
                { autoAlpha: 0.9, scale: 1, transformOrigin: "50% 50%" },
                { autoAlpha: 0, scale: 3.4, duration: 1.1, ease: "power1.out", overwrite: true },
              ),
            );
          }
        };

        /** A flight is done with a stop. If no other flight is using it, it fades back into the lit region. */
        const leave = (id: string) => {
          const count = (holds.get(id) ?? 1) - 1;
          holds.set(id, count);
          if (count > 0) return;
          play(gsap.to([part(id, "dot"), part(id, "label")], { autoAlpha: 0, duration: 0.45, ease: "power1.in", overwrite: true }));
          play(gsap.to(country(id), { ...LIT, duration: 0.45, ease: "power1.inOut", overwrite: true }));
        };

        /** The stops a trip keeps to itself while it flies: its East African ones. Destinations can be shared. */
        const reserved = (trip: Trip) => trip.stops.filter((id) => !destinationIds.has(id));

        const fly = (trip: Trip, plane: SVGGElement) => {
          reserved(trip).forEach((id) => busy.add(id));
          flying.add(trip);
          recent.push(trip);
          if (recent.length > RECENT) recent.shift();
          flownAt.set(trip, (takeOffs += 1));
          const tl = gsap.timeline({
            onComplete: () => {
              reserved(trip).forEach((id) => busy.delete(id));
              flying.delete(trip);
            },
          });

          tl.call(arrive, [trip.stops[0], false], 0);
          let t = 0.3;
          trip.legs.forEach((leg, n) => {
            const last = n === trip.legs.length - 1;
            const seconds = gsap.utils.clamp(LEG_SECONDS[0], LEG_SECONDS[1], leg.getTotalLength() / SPEED);
            const takeOff = t + 0.2;
            const land = takeOff + seconds;
            const path = { path: leg, align: leg, alignOrigin: [0.5, 0.5], autoRotate: true };
            const arrival = trip.stops[n + 1];

            // The line runs ahead: it starts first and is fully drawn when the plane is about half way.
            // autoRound off, because the offset runs from 1 to 0 and GSAP would snap it to whole pixels.
            tl.fromTo(
              leg,
              { strokeDashoffset: 1, autoAlpha: 1, strokeOpacity: 0.8 },
              { strokeDashoffset: 0, duration: seconds * 0.55 + 0.1, ease: "power1.out", autoRound: false, immediateRender: false },
              t,
            )
              .set(plane, { autoAlpha: 1 }, takeOff)
              .fromTo(plane, { scale: 0.55 }, { scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, takeOff)
              .fromTo(
                plane,
                { motionPath: { ...path, start: 0, end: 0 } },
                { motionPath: { ...path, start: 0, end: 1 }, duration: seconds, ease: "power1.inOut", immediateRender: false },
                takeOff,
              )
              // Touch down: the plane settles, and leaves the map after its final leg.
              .to(plane, { scale: 0.55, autoAlpha: last ? 0 : 1, duration: 0.25, ease: "power1.in" }, land - 0.12);

            if (!middleEastLit && destinationIds.has(arrival)) {
              middleEastLit = true;
              tl.to(destination, { ...LIT, duration: 0.45, stagger: 0.05, ease: "power2.out" }, Math.max(0, land - 1.1));
            }
            tl.call(arrive, [arrival, true], land - 0.08);
            // The plane is free for another trip as soon as it has left the map.
            if (last) tl.call(() => void free.push(plane), undefined, land + 0.2);

            // At a connection, turn to face the next leg while waiting, so the plane does not snap round on take-off.
            const next = trip.legs[n + 1];
            if (next) {
              const a = next.getPointAtLength(0);
              const b = next.getPointAtLength(6);
              const heading = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
              tl.to(plane, { rotation: `${heading.toFixed(1)}_short`, duration: LAYOVER - 0.05, ease: "power1.inOut" }, land + 0.15)
                // The leg just flown steps back once the plane moves on, so the map never fills with bright lines.
                .to(leg, { strokeOpacity: 0.3, duration: 0.6, ease: "power1.out" }, land + LAYOVER + 0.2);
            }
            t = land + (last ? 0 : LAYOVER);
          });

          // Journey over: wind the line in behind the plane, leg by leg, then let the stops fade.
          let wind = t + 0.3;
          trip.legs.forEach((leg) => {
            tl.to(leg, { strokeDashoffset: -1, duration: 0.4, ease: "power1.in", autoRound: false }, wind).set(leg, { autoAlpha: 0 }, wind + 0.4);
            wind += 0.3;
          });
          tl.call(() => trip.stops.forEach(leave), undefined, wind + 0.25)
            // Hold the trip's own stops until they have faded, so the next flight from here starts clean.
            .to({}, { duration: 0.5 }, wind + 0.25);

          master.add(tl, master.time());
        };

        /** True for a trip whose first leg stays inside East Africa. */
        const hops = (trip: Trip) => !destinationIds.has(trip.stops[1]);

        /**
         * Choose the next trip. It may not use an East African stop that a flight in progress is using,
         * repeat a recent trip, leave from right beside a country already in use, or be a second hop
         * inside East Africa while one is under way. Among the rest, four things count: leaving far from
         * the countries in use, differing in kind from the last one (direct after a connection, a
         * connection after a direct), heading somewhere no other plane is heading, and having waited
         * longest since it last flew. Some chance is mixed in so the order never repeats.
         */
        const pick = () => {
          const last = recent[recent.length - 1];
          const current = [...flying];
          const inUse = current.flatMap(reserved);
          const bound = new Set(current.flatMap((trip) => trip.stops.filter((id) => destinationIds.has(id))));
          const hopping = current.some(hops);
          let best: Trip | undefined;
          let bestScore = -1;
          for (const trip of trips) {
            if (recent.includes(trip) || trip.stops.some((id) => busy.has(id))) continue;
            // The very first flight goes straight to the Middle East, so that is what lights the region up.
            if (hops(trip) && (hopping || !last)) continue;
            const distance = inUse.length ? Math.min(...inUse.map((id) => apart(trip.stops[0], id))) : APART;
            if (distance < NEAR) continue;
            const spread = Math.min(distance, APART) / APART;
            const change = last && trip.direct !== last.direct ? 0.6 : 0;
            const waited = Math.min(takeOffs - (flownAt.get(trip) ?? -WAIT), WAIT) / WAIT;
            const shared = trip.stops.some((id) => bound.has(id)) ? 0.5 : 0;
            const score = spread * 0.6 + change + waited * 1.4 - shared + Math.random() * 0.5;
            if (score > bestScore) {
              best = trip;
              bestScore = score;
            }
          }
          return best;
        };

        /** Send up the next trip, then set the clock for the one after. If no plane or trip is free, try again shortly. */
        const launch = () => {
          const trip = free.length ? pick() : undefined;
          const plane = trip && free.shift();
          if (!trip || !plane) return void later(gsap.utils.random(0.3, 0.6), launch);
          fly(trip, plane);
          later(gsap.utils.random(GAP[0], GAP[1]), launch);
        };

        // Once, at the start: the map begins dim, East Africa lights up, and the first plane leaves.
        gsap.set(all, DIM);
        master.to(origin, { ...LIT, duration: 0.45, stagger: 0.05, ease: "power2.out" }, 1);
        later(1.9, launch);
        loop.current = master;

        return () => {
          master.kill();
          loop.current = null;
          gsap.set([...all, ...planes, ...Array.from(animated), ...Array.from(root.querySelectorAll("[data-pulse], .hero-trip, .hero-stop"))], {
            clearProps: "all",
          });
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting), { threshold: 0.05 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    loop.current?.paused(userPaused || offscreen);
  }, [userPaused, offscreen]);

  return (
    <div
      ref={ref}
      data-paused={userPaused || offscreen}
      className="hero-map relative h-[calc(min(104vw,620px)*0.95+3.5rem)] overflow-hidden lg:absolute lg:inset-0 lg:h-auto"
    >
      {children}
      <button
        type="button"
        onClick={() => setUserPaused((paused) => !paused)}
        aria-pressed={userPaused}
        aria-label={userPaused ? "Play map animation" : "Pause map animation"}
        className="absolute bottom-0 right-6 z-20 grid size-11 place-items-center border border-ivory/25 text-ivory/80 transition-[border-color,color,transform] duration-200 ease-out hover:border-gold hover:text-gold active:scale-[0.95] motion-reduce:hidden md:right-10 lg:bottom-9 lg:right-14"
      >
        {userPaused ? (
          <Play aria-hidden="true" className="size-4" strokeWidth={1.75} />
        ) : (
          <Pause aria-hidden="true" className="size-4" strokeWidth={1.75} />
        )}
      </button>
    </div>
  );
}
