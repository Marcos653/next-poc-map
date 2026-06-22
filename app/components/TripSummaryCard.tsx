import { Clock3, Database, Gauge, LocateFixed, MapPinned, Timer } from "lucide-react";
import { Trip } from "../types/trip";

type TripSummaryCardProps = {
  trip: Trip;
  gpsPointCount: number;
  gpsPointIntervalMeters: number;
};

export function TripSummaryCard({
  trip,
  gpsPointCount,
  gpsPointIntervalMeters,
}: TripSummaryCardProps) {
  const metrics = [
    { label: "Distância", value: trip.distance, icon: Gauge },
    { label: "Duração", value: trip.duration, icon: Timer },
    { label: "Inicio", value: trip.startedAt.slice(11), icon: Clock3 },
    { label: "Destino", value: trip.destination, icon: MapPinned },
    { label: "Pontos GPS", value: String(gpsPointCount), icon: Database },
    { label: "Intervalo", value: `${gpsPointIntervalMeters} m`, icon: LocateFixed },
  ];

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-bold text-slate-950">Resumo</h2>
      <div className="space-y-3">
        {metrics.map((metric) => (
          <div className="flex items-center gap-3" key={metric.label}>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <metric.icon size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">{metric.label}</p>
              <p className="truncate text-sm font-bold text-slate-900">{metric.value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
