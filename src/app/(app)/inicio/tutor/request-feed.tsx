"use client";

import { CalendarDays, Sparkles, UsersRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ToggleChip } from "@/components/ui/chip";
import { sessionCost } from "@/lib/cost";
import { durationLabel, formatCOP, formatShortDayTime } from "@/lib/format";

type FeedRequest = {
  id: string;
  subject_text: string;
  topic: string;
  scheduled_at: string;
  duration_minutes: number;
  participant_count: number;
  possibleMatch: boolean;
  unread: boolean;
  student: { full_name: string; semester: number } | null;
  myOffer: { status: string; hourly_rate: number } | null;
  matchingSubjects: string[];
};

/** "Solicitudes para ti" con filtros por asignatura (Inicio tutor). */
export function RequestFeed({ requests, subjects, rate }: { requests: FeedRequest[]; subjects: string[]; rate: number }) {
  const [filter, setFilter] = useState<string>("todas");
  const filters = [
    { id: "todas", label: `Todas (${requests.length})` },
    ...subjects.map((subject) => ({
      id: subject,
      label: `${subject} (${requests.filter((r) => r.matchingSubjects.includes(subject)).length})`,
    })),
  ];
  const visible = filter === "todas" ? requests : requests.filter((r) => r.matchingSubjects.includes(filter));
  const matches = requests.filter((r) => r.possibleMatch).length;

  return (
    <section aria-labelledby="solicitudes-para-ti" className="space-y-3">
      {subjects.length > 0 ? (
        <div className="-mx-gutter flex gap-2 overflow-x-auto px-gutter pb-1 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Filtrar por asignatura">
          {filters.map((item) => (
            <ToggleChip
              key={item.id}
              selected={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={filter === item.id ? "border-ink bg-ink [&_svg]:hidden" : undefined}
            >
              {item.label}
            </ToggleChip>
          ))}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <h2 id="solicitudes-para-ti" className="text-[0.9375rem] font-bold text-ink">
          Solicitudes para ti <span className="text-brand">({visible.length})</span>
        </h2>
        {matches > 0 ? (
          <Badge tone="success">
            <Sparkles aria-hidden className="size-3" />
            {matches === 1 ? "1 posible coincidencia" : `${matches} posibles coincidencias`}
          </Badge>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-card border border-line bg-surface p-4 text-center text-xs text-muted">
          No hay solicitudes de esta asignatura por ahora.
        </p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {visible.map((request) => {
            const estimate = sessionCost(request.myOffer?.hourly_rate ?? rate, request.duration_minutes, 1).total;
            const href = `/inicio/tutor/solicitudes/${request.id}`;
            return (
              <li key={request.id} className="rounded-card border border-line bg-surface p-4 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-1.5 text-2xs font-semibold text-brand">
                      {request.subject_text}
                      {request.unread ? <span className="size-1.5 rounded-full bg-brand" aria-label="Nueva" /> : null}
                    </p>
                    <h3 className="mt-0.5 text-sm font-bold text-ink">
                      <Link href={href} className="hover:underline">
                        {request.topic}
                      </Link>
                    </h3>
                    <p className="text-2xs text-muted">
                      {request.student?.full_name ?? "Estudiante"} · {request.student?.semester}° semestre
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-lg leading-tight font-bold text-success">{formatCOP(estimate)}</p>
                    <p className="text-2xs text-muted">{request.myOffer ? "Tu oferta" : "Pago estimado"}</p>
                  </div>
                </div>
                {request.possibleMatch ? (
                  <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-2xs font-semibold text-success-strong">
                    <Sparkles aria-hidden className="size-3" /> Posible coincidencia con tus asignaturas
                  </p>
                ) : null}
                <div className="mt-3 flex items-center justify-between gap-3 rounded-field bg-canvas px-3 py-2.5 text-2xs">
                  <span className="flex items-center gap-1.5 text-muted">
                    <CalendarDays aria-hidden className="size-3.5" />
                    {formatShortDayTime(request.scheduled_at)} ({durationLabel(request.duration_minutes)})
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-brand">
                    <UsersRound aria-hidden className="size-3.5" />
                    {request.participant_count} pers.
                  </span>
                </div>
                {request.myOffer ? (
                  <ButtonLink href={href} variant="soft" size="sm" block className="mt-3">
                    Oferta enviada · ver estado
                  </ButtonLink>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <ButtonLink href={href} variant="secondary" size="sm">
                      Ver
                    </ButtonLink>
                    <ButtonLink href={`${href}#aceptar`} size="sm">
                      Aceptar
                    </ButtonLink>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
