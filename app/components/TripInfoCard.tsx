import { CalendarClock, CircleCheck, MapPin, Truck, UserRound } from "lucide-react";
import { Trip } from "../types/trip";

type TripInfoCardProps = {
  trip: Trip;
};

export function TripInfoCard({ trip }: TripInfoCardProps) {
  const items = [
    { label: "Motorista", value: trip.driver, icon: UserRound },
    { label: "Caminhão", value: trip.truck, icon: Truck },
    { label: "Placa", value: trip.plate, icon: Truck },
    { label: "Inicio", value: trip.startedAt, icon: CalendarClock },
    { label: "Fim", value: trip.finishedAt, icon: CircleCheck },
    { label: "Origem", value: trip.origin, icon: MapPin },
    { label: "Destino", value: trip.destination, icon: MapPin },
  ];

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-950">Dados da viagem</h2>
          <p className="text-sm text-slate-500">{trip.id}</p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
          {trip.status}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3" key={item.label}>
            <item.icon className="mt-0.5 text-slate-500" size={18} />
            <div>
              <p className="text-xs font-medium text-slate-500">{item.label}</p>
              <p className="text-sm font-bold text-slate-900">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
