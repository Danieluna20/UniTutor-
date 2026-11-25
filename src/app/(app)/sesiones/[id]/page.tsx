import { Check, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TopBar } from "@/components/layout/top-bar";
import { LiveRefresh } from "@/components/live-refresh";
import { InlineAlert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, InfoTile, Overline } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { getMyProfile } from "@/lib/auth/session";
import { careerName } from "@/lib/careers";
import { sessionCost } from "@/lib/cost";
import { getSessionDetail, type SessionDetail } from "@/lib/data/session";
import { durationLong, firstName, formatCOP, formatDay, formatTime, isPast, shortName } from "@/lib/format";
import { CancelSessionButton, CompleteSessionButton, InviteMore, LocationPicker, ReminderButton } from "./session-actions";

export const metadata: Metadata = {
  title: "Resumen de sesión",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function SessionPage({ params, searchParams }: PageProps<"/sesiones/[id]">) {
  return (
    <div className="min-h-dvh bg-canvas">
      <Suspense fallback={<Loading />}>
        <SessionView params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SessionView({ params, searchParams }: PageProps<"/sesiones/[id]">) {
  const [{ id }, query, profile] = await Promise.all([params, searchParams, getMyProfile()]);
  if (!UUID.test(id)) notFound();
  const detail = await getSessionDetail(id, profile);
  if (!detail) notFound();

  const { session, request, isTutor, isOrganizer, participants } = detail;
  const confirmed = session.status === "confirmada";
  const statusBadge =
    session.status === "confirmada" ? (
      <span className="rounded-full bg-success-tint px-2 py-0.5 text-2xs font-bold text-success-strong">CONFIRMADA</span>
    ) : session.status === "completada" ? (
      <span className="rounded-full bg-white/20 px-2 py-0.5 text-2xs font-bold">COMPLETADA</span>
    ) : (
      <span className="rounded-full bg-danger-soft px-2 py-0.5 text-2xs font-bold text-danger">CANCELADA</span>
    );

  return (
    <>
      <LiveRefresh
        channel={`sesion-${session.id}`}
        watch={[
          { table: "sessions", filter: `id=eq.${session.id}` },
          { table: "session_participants", filter: `request_id=eq.${session.request_id}` },
        ]}
      />
      <TopBar title={isTutor ? "Resumen de sesión (Tutor)" : "Resumen de sesión"} backHref="/tutorias" trailing={statusBadge} />
      <main className="mx-auto w-full max-w-xl space-y-4 px-gutter pt-5 pb-10">
        {confirmed ? (
          <div className="flex flex-col items-center text-center">
            <div className="grid size-14 place-items-center rounded-full bg-success-tint text-success ring-8 ring-success-soft">
              <Check aria-hidden className="size-7" strokeWidth={2.5} />
            </div>
            <h1 className="mt-4 text-xl font-bold text-ink">{query.confirmada === "1" ? "¡Listo, tienes tutor!" : "¡Tutoría confirmada!"}</h1>
          </div>
        ) : (
          <h1 className="sr-only">Resumen de sesión</h1>
        )}
        {session.status === "cancelada" ? <InlineAlert tone="error" title="Esta sesión fue cancelada" /> : null}
        {session.status === "completada" ? <InlineAlert tone="success" title="Tutoría completada">¡Gracias por usar UniTutor!</InlineAlert> : null}

        <Card>
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-semibold text-brand">
              {request.subject_text} · {request.topic}
            </p>
            <Badge tone="success">{durationLong(session.duration_minutes)}</Badge>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <InfoTile label="Fecha" value={formatDay(session.scheduled_at)} />
            <InfoTile label="Hora" value={formatTime(session.scheduled_at)} />
          </div>
        </Card>

        <Counterpart detail={detail} />

        <Card>
          <div className="flex items-center justify-between gap-3">
            <Overline>Lugar de encuentro</Overline>
            {session.location ? <Badge tone="success">Confirmado</Badge> : <Badge tone="warning">Por acordar</Badge>}
          </div>
          <div className="mt-3">
            <LocationPicker sessionId={session.id} current={session.location} canEdit={confirmed && (isTutor || isOrganizer)} />
          </div>
          {session.location ? (
            <p className="mt-3 flex items-center gap-1.5 text-2xs text-muted">
              <MapPin aria-hidden className="size-3.5" /> Dentro de la Universidad de Córdoba
            </p>
          ) : null}
        </Card>

        <CostCard detail={detail} />

        <Card>
          <Overline>Participantes ({participants.length})</Overline>
          <ul className="mt-3 divide-y divide-line">
            {participants.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="truncate text-ink">
                  {p.user_id === profile.id ? `Tú (${firstName(profile.full_name)})` : (p.profile?.full_name ?? p.email)}
                </span>
                {p.is_organizer ? (
                  <Badge tone="brand">Organizador</Badge>
                ) : p.status === "aceptado" ? (
                  <Badge tone="success">Aceptó</Badge>
                ) : (
                  <Badge tone="warning">{p.user_id ? "Pendiente" : "Sin cuenta"}</Badge>
                )}
              </li>
            ))}
          </ul>
        </Card>

        <p className="rounded-card bg-canvas p-3 text-center text-2xs leading-relaxed text-muted ring-1 ring-line">
          El pago se hace directamente al tutor al encontrarse (efectivo o transferencia).
        </p>

        {confirmed ? (
          <div className="space-y-3 pt-1">
            {isTutor || isOrganizer ? <CompleteSessionButton sessionId={session.id} canComplete={isPast(session.scheduled_at)} /> : null}
            {!isPast(session.scheduled_at) && (isTutor || isOrganizer) ? (
              <p className="-mt-1 text-center text-2xs text-muted">Podrás finalizarla después de la hora acordada.</p>
            ) : null}
            <div className="grid grid-cols-2 gap-2">
              {isOrganizer ? <InviteMore requestId={request.id} /> : null}
              <ReminderButton
                id={session.id}
                title={`Tutoría: ${request.subject_text}`}
                description={`${request.topic} · UniTutor`}
                location={session.location}
                start={session.scheduled_at}
                minutes={session.duration_minutes}
              />
            </div>
            {isTutor || isOrganizer ? <CancelSessionButton sessionId={session.id} /> : null}
          </div>
        ) : null}
      </main>
    </>
  );
}

function Counterpart({ detail }: { detail: SessionDetail }) {
  const { session, request, isTutor, contacts, tutorCompleted } = detail;
  const person = isTutor ? session.student : session.tutor;
  if (!person) return null;
  const contact = contacts.find((c) => c.user_id === person.id);
  const message = isTutor
    ? `Hola ${firstName(person.full_name)}, soy tu tutor de ${request.subject_text} en UniTutor. ¿Nos vemos el ${formatDay(session.scheduled_at).toLowerCase()} a las ${formatTime(session.scheduled_at)}${session.location ? ` en ${session.location}` : ""}?`
    : `Hola ${firstName(person.full_name)}, te escribo por la tutoría de ${request.subject_text} (${request.topic}) en UniTutor, el ${formatDay(session.scheduled_at).toLowerCase()} a las ${formatTime(session.scheduled_at)}. ¿Dónde nos encontramos en la universidad?`;

  return (
    <Card>
      <div className="flex items-center gap-3">
        <Avatar name={person.full_name} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-ink">{person.full_name}</p>
          <p className="truncate text-2xs text-muted">
            {careerName(person.career_id)} · {person.semester}° semestre
            {isTutor ? "" : ` · ${tutorCompleted} ${tutorCompleted === 1 ? "tutoría" : "tutorías"}`}
          </p>
        </div>
        {contact && session.status === "confirmada" ? (
          <WhatsAppLink phone={contact.phone} message={message} label={`Escribir a ${shortName(person.full_name)} por WhatsApp`} />
        ) : null}
      </div>
      <p className="mt-2 text-2xs text-muted">
        {contact
          ? "Opcional: usa WhatsApp si prefieres coordinar por chat."
          : `${firstName(person.full_name)} aún no registró su WhatsApp. Pueden coordinar el lugar desde esta pantalla.`}
      </p>
    </Card>
  );
}

function CostCard({ detail }: { detail: SessionDetail }) {
  const { session, request } = detail;
  const { total, perPerson } = sessionCost(session.hourly_rate, session.duration_minutes, request.participant_count);
  return (
    <div className="flex items-center justify-between gap-3 rounded-card border border-brand-muted/60 bg-brand-soft px-4 py-3">
      <p className="text-2xs text-ink-soft">
        {formatCOP(session.hourly_rate)}/h × {durationLong(session.duration_minutes)} = {formatCOP(total)} · {request.participant_count} pers.
      </p>
      <p className="shrink-0 text-sm font-bold text-brand">{formatCOP(perPerson)} c/u</p>
    </div>
  );
}

function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Cargando sesión…</span>
      <div className="h-14 bg-brand" />
      <div className="mx-auto max-w-xl space-y-4 px-gutter pt-5">
        <Skeleton className="h-28 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-36 rounded-card" />
      </div>
    </div>
  );
}
