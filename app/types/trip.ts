export type TripStatus = "Finalizada" | "Em andamento" | "Cancelada";

export type Trip = {
  id: string;
  driver: string;
  truck: string;
  plate: string;
  status: TripStatus;
  origin: string;
  destination: string;
  startedAt: string;
  finishedAt: string;
  distance: string;
  duration: string;
};

export type GpsPoint = {
  lat: number;
  lng: number;
  recordedAt: string;
};

export type RoutePoint = {
  lat: number;
  lng: number;
};

export type TripEventType = "start" | "stop" | "finish";

export type TripEvent = {
  id: string;
  type: TripEventType;
  title: string;
  description: string;
  recordedAt: string;
  lat: number;
  lng: number;
};

export type TripExample = {
  trip: Trip;
  gpsPoints: GpsPoint[];
  routeGeometry: RoutePoint[];
  events: TripEvent[];
  audit: TripAudit;
};

export type TripAudit = {
  generatedBy: string;
  evidenceStatus: "complete" | "partial" | "missing";
  notes: string;
};
