import { CalendarDays, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { durationLabel, formatDayTime, peopleLabel } from "@/lib/format";

type RequestCardProps = {
  id: string;
  subject: string;
  topic: string;
  scheduledAt: string;
  durationMinutes: number;
  people: number;
  status: "abierta" | "asignada" | "cancelada";
  pendingOffers: number;
};

/** Tarjeta de "Mis solicitudes activas" (Inicio del estudiante). */
export function RequestCard({ id, subject, topic, scheduledAt, durationMinutes, people, status, pendingOffers }: RequestCardProps) {
  return (
    <Link
      href={`/solicitudes/${id}`}
      className="block rounded-card border border-line bg-surface p-4 shadow-card transition-colors hover:border-brand-muted"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-2xs font-medium text-brand">{subject}</p>
          <h3 className="mt-0.5 text-sm font-bold text-ink">{topic}</h3>
        </div>
        <RequestBadge status={status} pendingOffers={pendingOffers} />
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3 text-2xs">
        <span className="flex min-w-0 items-center gap-1.5 text-muted">
          <CalendarDays aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">{formatDayTime(scheduledAt)}</span>
        </span>
        {status === "asignada" ? (
          <span className="flex shrink-0 items-center font-semibold text-success-strong">
            Ver sesión <ChevronRight aria-hidden className="size-3.5" />
          </span>
        ) : pendingOffers > 0 ? (
          <span className="flex shrink-0 items-center font-semibold text-brand">
            Ver {pendingOffers === 1 ? "oferta" : "ofertas"} <ChevronRight aria-hidden className="size-3.5" />
          </span>
        ) : (
          <span className="shrink-0 font-semibold text-ink">{`${durationLabel(durationMinutes)} · ${peopleLabel(people)}`}</span>
        )}
      </div>
    </Link>
  );
}

export function RequestBadge({ status, pendingOffers }: { status: RequestCardProps["status"]; pendingOffers: number }) {
  if (status === "cancelada") return <Badge tone="neutral">Cancelada</Badge>;
  if (status === "asignada")
    return (
      <Badge tone="success" dot>
        Confirmada
      </Badge>
    );
  if (pendingOffers > 0)
    return (
      <Badge tone="brand" dot>
        {pendingOffers === 1 ? "1 oferta" : `${pendingOffers} ofertas`}
      </Badge>
    );
  return (
    <Badge tone="warning" dot>
      Buscando tutor
    </Badge>
  );
}
