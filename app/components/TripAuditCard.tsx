import { CheckCircle2, FileDown, ShieldCheck } from "lucide-react";
import { TripAudit } from "../types/trip";

type TripAuditCardProps = {
  audit: TripAudit;
  isGenerating: boolean;
  onGenerateReport: () => void;
};

const evidenceItems = [
  "Rota registrada",
  "Horários registrados",
  "Eventos registrados",
  "Relatório disponível",
];

export function TripAuditCard({ audit, isGenerating, onGenerateReport }: TripAuditCardProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2 text-emerald-700">
            <ShieldCheck size={18} />
            <span className="text-xs font-bold uppercase tracking-[0.16em]">Auditoria</span>
          </div>
          <h2 className="text-base font-bold text-slate-950">Auditoria da Viagem</h2>
          <p className="mt-1 text-sm text-slate-500">{audit.notes}</p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
          Completa
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
        {evidenceItems.map((item) => (
          <div
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700"
            key={item}
          >
            <CheckCircle2 className="text-emerald-600" size={17} />
            {item}
          </div>
        ))}
      </div>

      <button
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={isGenerating}
        onClick={onGenerateReport}
        type="button"
      >
        <FileDown size={18} />
        {isGenerating ? "Gerando PDF..." : "Gerar Relatório de Auditoria"}
      </button>
    </section>
  );
}
