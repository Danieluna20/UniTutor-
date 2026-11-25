import { CalendarDays, Clock, Sparkles, UsersRound } from "lucide-react";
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
import { getTutorRequest } from "@/lib/data/tutor";
import { durationLong, formatDay, formatDayTime, formatTime, isPast } from "@/lib/format";
import { AcceptPanel } from "./accept-panel";

export const metadata: Metadata = {
  title: "Detalle de solicitud",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function TutorRequestPage({ params, searchParams }: PageProps<"/inicio/tutor/solicitudes/[id]">) {
  return (
    <div className="min-h-dvh bg-canvas">
      <TopBar title="Detalle de solicitud" backHref="/inicio/tutor" />
      <main className="mx-auto w-full max-w-xl px-gutter pt-5 pb-10">
        <Suspense fallback={<Skeleton className="h-96 rounded-card" />}>
          <Detail params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function Detail({ params, searchParams }: PageProps<"/inicio/tutor/solicitudes/[id]">) {
  const [{ id }, query, profile] = await Promise.all([params, searchParams, getMyProfile()]);
  if (!UUID.test(id)) notFound();
  const request = await getTutorRequest(id, profile);
  if (!request) notFound();

  const studentName = request.student?.full_name ?? "El estudiante";
  const closed = request.status !== "abierta" || isPast(request.scheduled_at);

  return (
    <div className="space-y-4">
      {query.enviada === "1" ? (
        <InlineAlert tone="success" title="¡Oferta enviada!">
          {studentName} verá tu tarifa y elegirá tutor. Te avisaremos aquí y en la campana.
        </InlineAlert>
      ) : null}

      <Card className="flex items-center gap-3">
        <Avatar name={studentName} size="lg" />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink">
            {studentName} <Badge>Solicitante</Badge>
          </p>
          <p className="text-2xs text-muted">
            {careerName(request.student?.career_id ?? request.career_id)} · {request.student?.semester}° semestre
          </p>
        </div>
      </Card>

      <Card>
        <Overline className="text-brand">{request.subject_text}</Overline>
        <h1 className="mt-1 text-lg font-bold text-ink">{request.topic}</h1>
        {request.possibleMatch ? (
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-2xs font-semibold text-success-strong">
            <Sparkles aria-hidden className="size-3" /> Posible coincidencia con tus asignaturas
          </p>
        ) : null}
        {request.description ? (
          <>
            <Overline className="mt-4">Descripción del problema</Overline>
            <p className="mt-2 rounded-field bg-canvas px-3 py-2.5 text-sm leading-relaxed text-ink-soft">“{request.description}”</p>
          </>
        ) : null}
      </Card>

      <Card>
        <Overline>Logística de la sesión</Overline>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <InfoTile label={<span className="flex items-center gap-1"><CalendarDays aria-hidden className="size-3" />Fecha y hora</span>} value={formatDayTime(request.scheduled_at)} />
          <InfoTile label={<span className="flex items-center gap-1"><Clock aria-hidden className="size-3" />Duración</span>} value={durationLong(request.duration_minutes)} />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 rounded-field bg-brand-soft px-3 py-2.5">
          <span className="flex items-center gap-2 text-xs text-ink-soft">
            <UsersRound aria-hidden className="size-4 text-brand" />
            <span>
              Participantes
              <br />
              <strong className="text-sm text-ink">{request.participant_count === 1 ? "1 estudiante" : `${request.participant_count} estudiantes`}</strong>
            </span>
          </span>
          <Badge tone="brand">{request.participant_count > 1 ? "Sesión grupal" : "Individual"}</Badge>
        </div>
      </Card>

      {request.mySessionId ? (
        <InlineAlert tone="success" title="¡Te eligieron como tutor!">
          <ButtonLink href={`/sesiones/${request.mySessionId}`} size="sm" variant="success" className="mt-2">
            Ver sesión confirmada
          </ButtonLink>
        </InlineAlert>
      ) : request.myOffer?.status === "no_elegida" ? (
        <InlineAlert tone="info" title="El estudiante eligió a otro tutor">Gracias por ofertar. Habrá más solicitudes.</InlineAlert>
      ) : closed && request.myOffer?.status !== "pendiente" ? (
        <InlineAlert tone="info" title="Esta solicitud ya no está disponible" />
      ) : (
        <AcceptPanel
          requestId={request.id}
          studentName={studentName}
          whenLabel={`el ${formatDay(request.scheduled_at).toLowerCase()} a las ${formatTime(request.scheduled_at)}`}
          durationMinutes={request.duration_minutes}
          people={request.participant_count}
          defaultRate={profile.hourly_rate ?? 20000}
          myOffer={request.myOffer}
        />
      )}
    </div>
  );
}
