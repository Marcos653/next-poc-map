"use client";

import dynamic from "next/dynamic";
import { RefObject } from "react";
import { GpsPoint, RoutePoint, TripEvent } from "../types/trip";

type TripMapSectionProps = {
  points: GpsPoint[];
  routeGeometry: RoutePoint[];
  events: TripEvent[];
  pointIntervalMeters: number;
  mapCaptureRef?: RefObject<HTMLElement | null>;
};

const TripMap = dynamic(() => import("./TripMap").then((mod) => mod.TripMap), {
  ssr: false,
  loading: () => (
    <section className="flex min-h-[520px] items-center justify-center rounded-lg border border-slate-200 bg-white text-sm text-slate-500 shadow-sm xl:min-h-[650px]">
      Carregando mapa...
    </section>
  ),
});

export function TripMapSection({
  points,
  routeGeometry,
  events,
  pointIntervalMeters,
  mapCaptureRef,
}: TripMapSectionProps) {
  return (
    <TripMap
      events={events}
      mapCaptureRef={mapCaptureRef}
      pointIntervalMeters={pointIntervalMeters}
      points={points}
      routeGeometry={routeGeometry}
    />
  );
}
