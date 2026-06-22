"use client";

import L from "leaflet";
import { RefObject, useEffect } from "react";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { GpsPoint, RoutePoint, TripEvent } from "../types/trip";

type TripMapProps = {
  points: GpsPoint[];
  routeGeometry: RoutePoint[];
  events: TripEvent[];
  pointIntervalMeters: number;
  mapCaptureRef?: RefObject<HTMLElement | null>;
};

const markerIcon = (color: "green" | "red" | "blue") =>
  L.divIcon({
    className: "trip-marker",
    html: `<span class="trip-marker__pin trip-marker__pin--${color}"></span>`,
    iconAnchor: [10, 10],
    iconSize: [20, 20],
    popupAnchor: [0, -10],
  });

function FitRouteBounds({ points }: { points: RoutePoint[] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) {
      return;
    }

    const bounds = L.latLngBounds(points.map((point) => [point.lat, point.lng]));
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
  }, [map, points]);

  return null;
}

export function TripMap({
  points,
  routeGeometry,
  events,
  pointIntervalMeters,
  mapCaptureRef,
}: TripMapProps) {
  const route = routeGeometry.map((point) => [point.lat, point.lng] as [number, number]);
  const gpsRoute = points.map((point) => [point.lat, point.lng] as [number, number]);
  const center = route[0] ?? gpsRoute[0] ?? [-22.4165, -42.9703];
  const startEvent = events.find((event) => event.type === "start");
  const finishEvent = events.find((event) => event.type === "finish");
  const stopEvents = events.filter((event) => event.type === "stop");

  return (
    <section
      className="relative min-h-[520px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
      data-map-capture="true"
      ref={mapCaptureRef}
    >
      <MapContainer
        center={center}
        className="h-[520px] w-full xl:h-[650px]"
        scrollWheelZoom
        zoom={9}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          crossOrigin="anonymous"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitRouteBounds points={routeGeometry.length > 0 ? routeGeometry : points} />

        <Polyline
          pathOptions={{ color: "#2563eb", opacity: 0.9, weight: 5 }}
          positions={route.length > 0 ? route : gpsRoute}
        />

        {points.map((point, index) => (
          <CircleMarker
            center={[point.lat, point.lng]}
            key={`${point.recordedAt}-${index}`}
            pathOptions={{
              color: "#1d4ed8",
              fillColor: "#ffffff",
              fillOpacity: 0.95,
              opacity: 0.72,
              weight: 1,
            }}
            radius={2.4}
          />
        ))}

        {startEvent && (
          <Marker icon={markerIcon("green")} position={[startEvent.lat, startEvent.lng]}>
            <Popup>
              <strong>{startEvent.title}</strong>
              <br />
              {startEvent.recordedAt}
              <br />
              {startEvent.description}
            </Popup>
          </Marker>
        )}

        {stopEvents.map((event) => (
          <Marker icon={markerIcon("blue")} key={event.id} position={[event.lat, event.lng]}>
            <Popup>
              <strong>{event.title}</strong>
              <br />
              {event.recordedAt}
              <br />
              {event.description}
            </Popup>
          </Marker>
        ))}

        {finishEvent && (
          <Marker icon={markerIcon("red")} position={[finishEvent.lat, finishEvent.lng]}>
            <Popup>
              <strong>{finishEvent.title}</strong>
              <br />
              {finishEvent.recordedAt}
              <br />
              {finishEvent.description}
            </Popup>
          </Marker>
        )}
      </MapContainer>

      <div className="absolute bottom-4 right-4 z-[500] rounded-lg border border-slate-200 bg-white/95 p-3 text-xs font-medium text-slate-700 shadow-lg">
        <div className="mb-2 font-bold text-slate-950">Legenda</div>
        <div className="space-y-1.5">
          <LegendItem color="bg-emerald-500" label="Início" />
          <LegendItem color="bg-blue-600" label="Paradas" />
          <LegendItem color="bg-red-500" label="Fim" />
          <div className="flex items-center gap-2">
            <span className="h-1 w-5 rounded-full bg-blue-600" />
            Rota GPS
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full border border-blue-700 bg-white" />
            Ponto a cada {pointIntervalMeters} m
          </div>
        </div>
      </div>
    </section>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`size-3 rounded-full ${color}`} />
      {label}
    </div>
  );
}
