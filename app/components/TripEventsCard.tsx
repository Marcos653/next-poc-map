import { Flag, MapPin, PauseCircle } from "lucide-react";
import { TripEvent } from "../types/trip";

type TripEventsCardProps = {
  events: TripEvent[];
};

const eventIcon = {
  start: Flag,
  stop: PauseCircle,
  finish: MapPin,
};

export function TripEventsCard({ events }: TripEventsCardProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-bold text-slate-950">Eventos</h2>
      <div className="space-y-4">
        {events.map((event) => {
          const Icon = eventIcon[event.type];

          return (
            <div className="flex gap-3" key={event.id}>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <Icon size={17} />
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">{event.title}</p>
                  <span className="shrink-0 text-xs text-slate-500">
                    {event.recordedAt.slice(11)}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-5 text-slate-500">{event.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
