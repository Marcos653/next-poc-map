import { BarChart3, MapPinned, Route, Truck } from "lucide-react";
import { ReactNode } from "react";

type LayoutProps = {
  children: ReactNode;
};

const navItems = [
  { label: "Viagens", icon: Route, active: true },
  { label: "Mapa", icon: MapPinned, active: false },
  { label: "Frota", icon: Truck, active: false },
  { label: "Relatorios", icon: BarChart3, active: false },
];

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-800 bg-slate-950 px-4 py-5 text-white lg:block">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500 text-slate-950">
            <Truck size={22} strokeWidth={2.4} />
          </div>
          <div>
            <strong className="block text-sm font-bold">LogTrack</strong>
            <span className="text-xs text-slate-400">Monitoramento</span>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => (
            <a
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                item.active
                  ? "bg-white text-slate-950"
                  : "text-slate-300 hover:bg-slate-900 hover:text-white"
              }`}
              href="#"
              key={item.label}
            >
              <item.icon size={18} />
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur md:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Histórico de viagem
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                Mapa de rota do caminhão
              </h1>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
              <span className="size-2 rounded-full bg-emerald-500" />
              Dados mockados para POC
            </div>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}
