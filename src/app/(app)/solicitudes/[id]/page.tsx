import { Check, CircleCheck, Clock, MapPin, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TopBar } from "@/components/layout/top-bar";
import { InlineAlert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, InfoTile, Overline } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyProfile } from "@/lib/auth/session";
import { careerName } from "@/lib/careers";
import { cn } from "@/lib/cn";
import { sessionCost } from "@/lib/cost";
import { getRequestDetail, type RequestDetail } from "@/lib/data/student";
import { durationLong, firstName, formatCOP, formatDayTime, shortName } from "@/lib/format";
import { CancelRequestButton, ChooseTutorButton, InvitationResponse } from "./request-actions";
import { LiveRefresh } from "@/components/live-refresh";

export const metadata: Metadata = {
  title: "Estado de solicitud",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function RequestPage({ params, searchParams }: PageProps<"/solicitudes/[id]">) {
  return (
    <div className="min-h-dvh bg-canvas">
      <TopBar title="Estado de solicitud" backHref="/inicio" backIcon="close" align="center" />
      <main className="mx-auto w-full max-w-xl px-gutter pt-6 pb-10">
        <Suspense fallback={<DetailSkeleton />}>
          <Detail params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function Detail({ params, searchParams }: PageProps<"/solicitudes/[id]">) {
  const [{ id }, query, profile] = await Promise.all([params, searchParams, getMyProfile()]);
  if (!UUID.test(id)) notFound();
  const detail = await getRequestDetail(id, profile.id);
  if (!detail) notFound();

  const { request, isOrganizer, me } = detail;
  const justPublished = query.publicada === "1" && isOrganizer;
  const failedInvites = Number(query.fallidas ?? 0);
  const invitationPending = !isOrganizer && me.status === "pendiente" && request.status !== "cancelada";

  return (
    <div className="space-y-5">
      <LiveRefresh
        channel={`solicitud-${request.id}`}
        watch={[
          { table: "offers", filter: `request_id=eq.${request.id}` },
          { table: "requests", filter: `id=eq.${request.id}` },
          { table: "session_participants", filter: `request_id=eq.${request.id}` },
        ]}
      />
      {justPublished ? (
        <div className="flex flex-col items-center text-center">
          <div className="grid size-20 place-items-center rounded-full bg-success-tint text-success ring-8 ring-success-soft">
            <Check aria-hidden className="size-9" strokeWidth={2.5} />
          </div>
          <h1 className="mt-5 text-xl font-bold text-ink">¡Solicitud publicada!</h1>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted">
            Avisamos a los tutores de {careerName(request.career_id)} de semestres superiores al tuyo.
          </p>
        </div>
      ) : (
        <h1 className="sr-only">Estado de la solicitud</h1>
      )}

      {failedInvites > 0 ? (
        <InlineAlert tone="warning" title={`No pudimos invitar a ${failedInvites === 1 ? "1 persona" : `${failedInvites} personas`}`}>
          Revisa los correos en la lista de participantes.
        </InlineAlert>
      ) : null}

      <StatusBox detail={detail} />

      {request.session && request.session.status !== "cancelada" ? (
        <ButtonLink href={`/sesiones/${request.session.id}`} variant="soft" block>
          Ver la sesión
        </ButtonLink>
      ) : null}

      {request.status === "abierta" && detail.offers.length > 0 ? <Offers detail={detail} /> : null}

      {invitationPending ? (
        <Card className="border-brand-muted bg-brand-soft">
          <p className="text-sm font-semibold text-ink">¿Te unes a esta tutoría?</p>
          <p className="mt-1 mb-4 text-xs text-ink-soft">
            Te invitaron a estudiar en grupo. El costo del tutor se divide entre todos los que se unan.
          </p>
          <InvitationResponse requestId={request.id} participantId={me.id} />
        </Card>
      ) : null}

      <Summary detail={detail} profileName={profile.full_name} />

      <div className="flex flex-col gap-2 pt-2">
        {justPublished ? (
          <ButtonLink href="/inicio" size="lg" block>
            Ir al inicio
          </ButtonLink>
        ) : null}
        {isOrganizer && request.status === "abierta" ? <CancelRequestButton requestId={request.id} /> : null}
      </div>
    </div>
  );
}

function Offers({ detail }: { detail: RequestDetail }) {
  const { request, offers, isOrganizer } = detail;
  return (
    <section aria-labelledby="ofertas" className="space-y-3">
      <h2 id="ofertas" className="text-[0.9375rem] font-bold text-ink">
        {offers.length === 1 ? "1 tutor aceptó tu solicitud" : `${offers.length} tutores aceptaron tu solicitud`}
      </h2>
      {offers.map((offer) => {
        const { total, perPerson } = sessionCost(offer.hourlyRate, request.duration_minutes, request.participant_count);
        const name = shortName(offer.tutor.full_name);
        return (
          <Card key={offer.id} as="article">
            <div className="flex items-start gap-3">
              <Avatar name={offer.tutor.full_name} size="lg" shape="rounded" tone="solid" />
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-ink">{name}</h3>
                <p className="text-2xs text-muted">
                  {careerName(offer.tutor.career_id)} · {offer.tutor.semester}° semestre
                </p>
                <p className="text-2xs font-semibold text-success-strong">
                  {offer.completed === 1 ? "1 tutoría completada" : `${offer.completed} tutorías completadas`}
                </p>
              </div>
            </div>
            {offer.subjects.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Asignaturas que domina">
                {offer.subjects.map((subject) => (
                  <li key={subject}>
                    <Badge tone="brand">{subject}</Badge>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-3 flex items-center justify-between gap-3 rounded-field border border-brand-muted/60 bg-brand-soft px-3 py-2.5">
              <div>
                <p className="text-2xs text-muted">Tarifa del tutor</p>
                <p className="text-lg font-bold text-brand">
                  {formatCOP(offer.hourlyRate)}
                  <span className="text-xs font-medium">/h</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xs text-muted">
                  {request.participant_count > 1 ? `Dividido entre ${request.participant_count}` : `Total (${durationLong(request.duration_minutes)})`}
                </p>
                <p className="mt-0.5 rounded-field border border-line bg-surface px-2 py-1 text-xs font-bold text-ink">
                  {request.participant_count > 1 ? `${formatCOP(perPerson)} c/u` : formatCOP(total)}
                </p>
              </div>
            </div>
            {isOrganizer ? (
              <div className="mt-3">
                <ChooseTutorButton
                  offerId={offer.id}
                  tutorName={name}
                  summary={`Tarifa ${formatCOP(offer.hourlyRate)}/h · total ${formatCOP(total)}${request.participant_count > 1 ? ` (${formatCOP(perPerson)} por persona)` : ""}.`}
                />
              </div>
            ) : null}
          </Card>
        );
      })}
    </section>
  );
}

function StatusBox({ detail }: { detail: RequestDetail }) {
  const { request, alertCount, pendingOffers } = detail;
  const session = request.session;

  if (request.status === "cancelada" || session?.status === "cancelada") {
    return (
      <InlineAlert tone="info" title="Solicitud cancelada">
        Esta tutoría ya no está activa.
      </InlineAlert>
    );
  }

  if (session?.status === "completada") {
    return (
      <InlineAlert tone="success" title="Tutoría completada">
        Tutor: {session.tutor?.full_name}
      </InlineAlert>
    );
  }

  if (session?.status === "confirmada") {
    return (
      <div className="flex items-center gap-3 rounded-card bg-success p-4 text-white">
        <CircleCheck aria-hidden className="size-8 shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-bold">Tutoría confirmada con {shortName(session.tutor?.full_name ?? "tu tutor")}</p>
          <p className="flex items-center gap-1 text-2xs text-white/90">
            <MapPin aria-hidden className="size-3.5" />
            {session.location ?? "Lugar por acordar"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-card border border-warning-line bg-warning-soft p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-field bg-warning-line/60 text-warning">
        <Clock aria-hidden className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm font-bold text-warning">
          <span aria-hidden className="size-1.5 rounded-full bg-warning-dot" />
          {pendingOffers > 0 ? (pendingOffers === 1 ? "1 tutor aceptó" : `${pendingOffers} tutores aceptaron`) : "Buscando tutor"}
        </p>
        <p className="text-2xs text-warning">
          {alertCount === 0
            ? "Aún no hay tutores disponibles en esa carrera. Te avisaremos."
            : alertCount === 1
              ? "1 tutor notificado"
              : `${alertCount} tutores notificados`}
          {pendingOffers > 0 ? " · Elige tu tutor abajo" : ""}
        </p>
      </div>
    </div>
  );
}

function Summary({ detail, profileName }: { detail: RequestDetail; profileName: string }) {
  const { request, participants } = detail;
  const active = participants.filter((p) => p.status !== "rechazado");
  const session = request.session;
  const cost = session ? sessionCost(session.hourly_rate, request.duration_minutes, request.participant_count) : null;

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <Overline>Resumen de solicitud</Overline>
        <Badge tone="brand">{request.participant_count > 1 ? "Grupal" : "Individual"}</Badge>
      </div>

      <dl className="mt-4 space-y-2 border-b border-line pb-4 text-xs">
        <Row label="Asignatura" value={request.subject_text} />
        <Row label="Tema" value={request.topic} />
        <Row label="Carrera" value={careerName(request.career_id)} />
      </dl>

      {request.description ? (
        <p className="mt-4 rounded-field bg-canvas px-3 py-2.5 text-xs leading-relaxed text-ink-soft">“{request.description}”</p>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <InfoTile label="Fecha y hora" value={formatDayTime(request.scheduled_at)} />
        <InfoTile label="Duración" value={durationLong(request.duration_minutes)} />
      </div>

      <div className="mt-4 border-t border-line pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-2xs text-muted">
            <UsersRound aria-hidden className="size-3.5" />
            Participantes ({active.length})
          </p>
          {cost ? (
            <p className="text-2xs font-semibold text-brand">
              {formatCOP(cost.perPerson)} c/u
            </p>
          ) : (
            <p className="text-2xs font-semibold text-brand">Costo dividido</p>
          )}
        </div>
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {active.map((p) => {
            const label = p.id === detail.me.id ? `Tú (${firstName(profileName)})` : (p.profile?.full_name ?? p.email);
            return (
              <li
                key={p.id}
                className={cn(
                  "inline-flex max-w-full items-center gap-1 truncate rounded-full px-3 py-1 text-2xs font-medium",
                  p.status === "pendiente" ? "border border-dashed border-brand-muted text-muted" : "bg-brand-soft text-brand",
                )}
              >
                <span className="truncate">{label}</span>
                {p.is_organizer ? <span className="text-brand/70">· organiza</span> : null}
                {p.status === "pendiente" ? <span>· {p.user_id ? "pendiente" : "sin cuenta"}</span> : null}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-2xs text-muted">
          {cost
            ? `Tarifa ${formatCOP(session!.hourly_rate)}/h × ${durationLong(request.duration_minutes)} = ${formatCOP(cost.total)}, dividido entre ${request.participant_count}.`
            : `El costo del tutor se dividirá en partes iguales entre ${request.participant_count === 1 ? "los participantes" : `las ${request.participant_count} personas`}.`}
        </p>
      </div>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="text-right font-semibold text-ink">{value}</dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-5" role="status">
      <span className="sr-only">Cargando solicitud…</span>
      <Skeleton className="h-18 rounded-card" />
      <Skeleton className="h-72 rounded-card" />
    </div>
  );
}
