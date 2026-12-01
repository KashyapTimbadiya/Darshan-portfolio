"use client";

import { suppressScrollSounds } from "@/lib/sound/engine";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { holdAutoScroll } from "@/lib/auto-scroll";
import { DOORS, type Door } from "@/lib/data";
import { onScreen } from "@/lib/on-screen";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { doorIndexOf } from "./destinations";
import { DoorApproach } from "./DoorApproach";
import { DoorJourney } from "./DoorJourney";
import { DoorZoom } from "./DoorZoom";
import { arrivesByDoors, glideTo } from "./landing";
import { focusLanding, useTripGuards } from "./trip-guards";
import { useLeaveIntercept } from "./use-leave-intercept";
import { useHomeLinks } from "./use-home-links";
import type { DoorRect } from "./zoom-math";

type Route = { readonly from: string; readonly to: string; readonly arrived: boolean }; // arrived is latched once the destination is underneath
type Trip = Route & (
  | { readonly kind: "approach"; readonly door: Door } // scrolling to the doors after a menu link on the home page
  | { readonly kind: "enter"; readonly door: Door; readonly rect: DoorRect } // walking in
  | { readonly kind: "leave" } // backing out of a work page
);
type EnterDoor = (door: Door, element: HTMLElement) => void;

const GLIDE_DELAY_MS = 120;

const DoorTransitionContext = createContext<EnterDoor>(() => {});
export const useEnterDoor = (): EnterDoor => useContext(DoorTransitionContext);

/** The trip as it should be now that the address is `path`; null means the visitor went somewhere else. */
function followRoute(trip: Trip, path: string): Trip | null {
  if (path === trip.to) return trip.arrived ? trip : { ...trip, arrived: true };
  return !trip.arrived && path === trip.from ? trip : null;
}

/** Lives above the pages, so the door animations carry on while the route changes underneath. */
export function DoorTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const reduced = usePrefersReducedMotion();
  const [trip, setTrip] = useState<Trip | null>(null);
  const pushed = useRef(false);

  if (trip) {
    const next = followRoute(trip, path);
    if (next !== trip) setTrip(next); // adjusted while rendering, so a stale overlay is never painted
  }

  const enter = useCallback<EnterDoor>((door, element) => {
    if (reduced) { router.push(door.href); return; }
    if (trip) return;
    const { left, top, width, height } = element.getBoundingClientRect();
    pushed.current = false;
    element.blur();
    router.prefetch(door.href);
    setTrip({ kind: "enter", door, rect: { left, top, width, height }, from: path, to: door.href, arrived: false });
  }, [path, reduced, router, trip]);

  useHomeLinks(path, trip === null, reduced, (to) => {
    pushed.current = false;
    (document.activeElement as HTMLElement | null)?.blur();
    router.prefetch(to);
    setTrip({ kind: "approach", door: DOORS[doorIndexOf(to)], from: path, to, arrived: false });
  });

  /** In front of the doors now: open the chosen one where it really stands. */
  const openChosenDoor = () => {
    if (trip?.kind !== "approach") return;
    const element = onScreen(`#work button[aria-label="Open ${trip.door.title}"]`);
    if (!element) { router.push(trip.to); setTrip(null); return; }
    const { left, top, width, height } = element.getBoundingClientRect();
    setTrip({ ...trip, kind: "enter", rect: { left, top, width, height } });
  };

  useLeaveIntercept(path, !reduced && trip === null, (to) => {
    pushed.current = false;
    holdAutoScroll(true); // the journey does the scrolling at the other end
    (document.activeElement as HTMLElement | null)?.blur();
    router.prefetch(to);
    setTrip({ kind: "leave", from: path, to, arrived: false });
  });

  const navigate = useCallback(() => {
    if (!trip || trip.arrived || path !== trip.from || pushed.current) return;
    pushed.current = true;
    router.push(trip.to);
  }, [path, router, trip]);

  const cancel = useCallback(() => setTrip(null), []);
  const destination = trip?.to;
  const finish = useCallback(() => {
    setTrip(null);
    if (!destination) return;
    focusLanding(destination);
    suppressScrollSounds(2500); // the glide to the destination is the site scrolling, not the visitor
    // a moment later, once the page's scrolling has been released, scroll from the doors to the destination
    if (arrivesByDoors(destination)) window.setTimeout(() => glideTo(destination), GLIDE_DELAY_MS);
  }, [destination]);

  useTripGuards({ active: trip !== null, arrived: trip?.arrived ?? false, destination: trip?.to ?? null, onCancel: cancel, onStalled: () => {
    // e.g. the tab was hidden and the animation never finished: still take the visitor where they asked to go
    if (trip && !trip.arrived && !pushed.current) router.push(trip.to);
    cancel();
  } });

  // whenever no journey is running (finished or cancelled), pages may scroll themselves again
  useEffect(() => { if (!trip) holdAutoScroll(false); }, [trip]);

  const toDoor = trip ? doorIndexOf(trip.to) : -1;

  return (
    <DoorTransitionContext.Provider value={enter}>
      {children}
      {trip?.kind === "approach" && <DoorApproach onThere={openChosenDoor} />}
      {trip?.kind === "enter" && <DoorZoom door={trip.door} rect={trip.rect} arrived={trip.arrived} onInside={navigate} onDone={finish} />}
      {trip?.kind === "leave" && DOORS[doorIndexOf(trip.from)] && (
        <DoorJourney fromDoor={doorIndexOf(trip.from)} toDoor={toDoor >= 0 ? toDoor : null} arrived={trip.arrived} onNavigate={navigate} onDone={finish} />
      )}
    </DoorTransitionContext.Provider>
  );
}
