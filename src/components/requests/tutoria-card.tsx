import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import type { TutoriaItem } from "@/lib/data/student";
import { durationLabel, formatCOP, formatShortDayTime, peopleLabel, shortName } from "@/lib/format";

const STATES: Record<TutoriaItem["state"], { label: string; tone: "warning" | "success" | "brand" | "neutral" | "danger" }> = {
  buscando: { label: "Buscando tutor", tone: "warning" },
  ofertas: { label: "Con ofertas", tone: "brand" },
  confirmada: { label: "Confirmada", tone: "success" },
  completada: { label: "Completada", tone: "neutral" },
  cancelada: { label: "Cancelada", tone: "danger" },
  invitacion: { label: "Te invitaron", tone: "brand" },
  vencida: { label: "Sin tutor", tone: "neutral" },
};

/** Tarjeta de "Mis tutorías". */
export function TutoriaCard({ item }: { item: TutoriaItem }) {
  const state = STATES[item.state];
  const right = item.asTutor
    ? item.amount !== null
      ? <span className="font-bold text-success-strong">+{formatCOP(item.amount)}</span>
      : null
    : item.location
      ? <span className="truncate font-semibold text-ink">{item.location}</span>
      : <span className="font-semibold text-ink">{`${durationLabel(item.durationMinutes)} · ${peopleLabel(item.people)}`}</span>;

  return (
    <article className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-2xs font-medium text-brand">
            <span className="truncate">{item.subject}</span>
            {item.asTutor ? <span className="rounded bg-canvas px-1.5 py-0.5 text-[0.625rem] font-bold tracking-wide text-muted uppercase">Como tutor</span> : null}
          </p>
          <h3 className="mt-0.5 text-sm font-bold text-ink">{item.topic}</h3>
          <p className="mt-0.5 text-2xs text-muted">
            {item.asTutor ? "Estudiante: " : "Tutor: "}
            {item.counterpart ? shortName(item.counterpart) : <span className="italic">Por asignar</span>}
          </p>
        </div>
        <Badge tone={state.tone} dot={item.state === "buscando" || item.state === "confirmada"}>
          {state.label}
        </Badge>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 rounded-field bg-canvas px-3 py-2.5 text-2xs">
        <span className="flex shrink-0 items-center gap-1.5 text-muted">
          <CalendarDays aria-hidden className="size-3.5" />
          {formatShortDayTime(item.scheduledAt)}
        </span>
        {right}
      </div>
      <ButtonLink
        href={item.href}
        variant={item.state === "confirmada" ? "soft" : "secondary"}
        size="sm"
        block
        className="mt-3"
      >
        {item.state === "invitacion" ? "Responder invitación" : "Ver detalle"}
      </ButtonLink>
    </article>
  );
}
