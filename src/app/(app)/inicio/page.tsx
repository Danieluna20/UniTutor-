import { ChevronRight, MessageCircleMore, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ModeSwitch } from "@/components/home/mode-switch";
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { LiveRefresh } from "@/components/live-refresh";
import { RequestCard } from "@/components/requests/request-card";
import { SessionCard } from "@/components/requests/session-card";
import { ButtonLink } from "@/components/ui/button";
import { Card, SectionHeader } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getMyProfile } from "@/lib/auth/session";
import { careerName } from "@/lib/careers";
import { getStudentHome, pendingOffers } from "@/lib/data/student";
import { firstName, formatDayTime } from "@/lib/format";

export const metadata: Metadata = {
  title: "Inicio",
};

const MAX_ACTIVE = 3;

export default function InicioPage() {
  return (
    <AppShell>
      <Suspense fallback={<HomeSkeleton />}>
        <StudentHome />
      </Suspense>
    </AppShell>
  );
}

async function StudentHome() {
  const profile = await getMyProfile();
  if (profile.role === "tutor") redirect("/inicio/tutor");
  const home = await getStudentHome(profile);
  const isEmpty = home.activeRequests.length === 0 && home.upcomingSessions.length === 0 && home.invitations.length === 0;

  return (
    <>
      <LiveRefresh channel={`inicio-${profile.id}`} watch={[{ table: "notifications", filter: `user_id=eq.${profile.id}` }]} />
      <AppHeader
        title={`Hola, ${firstName(profile.full_name)}`}
        subtitle={`${careerName(profile.career_id)} · ${profile.semester}° sem.`}
        userName={profile.full_name}
        unreadCount={home.unread}
      >
        {profile.role === "ambos" ? <ModeSwitch current="estudiante" /> : null}
      </AppHeader>

      {isEmpty ? (
        <div className="px-gutter py-8 lg:px-0">
          <EmptyState
            icon={<MessageCircleMore />}
            title="Aún no tienes solicitudes."
            description="¡Pide tu primera tutoría! Conecta en minutos con estudiantes de semestres superiores de tu carrera."
            action={<PedirTutoria />}
          />
          <PopularSubjects subjects={home.popularSubjects} className="mt-4" />
        </div>
      ) : (
        <div className="space-y-7 px-gutter py-5 lg:px-0">
          <div className="lg:max-w-sm">
            <PedirTutoria />
          </div>

          {home.invitations.length > 0 ? (
            <section aria-labelledby="invitaciones" className="space-y-3">
              <SectionHeader id="invitaciones" title="Te invitaron" />
              {home.invitations.map((request) => (
                <Link
                  key={request.id}
                  href={`/solicitudes/${request.id}`}
                  className="flex items-center justify-between gap-3 rounded-card border border-brand-muted bg-brand-soft p-4"
                >
                  <div className="min-w-0">
                    <p className="text-2xs font-medium text-brand">{request.subject_text}</p>
                    <p className="truncate text-sm font-bold text-ink">{request.topic}</p>
                    <p className="text-2xs text-muted">{formatDayTime(request.scheduled_at)}</p>
                  </div>
                  <span className="flex shrink-0 items-center text-xs font-semibold text-brand">
                    Responder <ChevronRight aria-hidden className="size-4" />
                  </span>
                </Link>
              ))}
            </section>
          ) : null}

          <div className="grid gap-7 lg:grid-cols-2">
            <section aria-labelledby="solicitudes-activas" className="space-y-3">
              <SectionHeader
                id="solicitudes-activas"
                title="Mis solicitudes activas"
                action={
                  <Link href="/tutorias" className="text-xs font-semibold text-brand hover:underline">
                    Ver todas
                  </Link>
                }
              />
              {home.activeRequests.length === 0 ? (
                <Card className="text-center text-xs text-muted">No tienes solicitudes abiertas.</Card>
              ) : (
                home.activeRequests.slice(0, MAX_ACTIVE).map((request) => (
                  <RequestCard
                    key={request.id}
                    id={request.id}
                    subject={request.subject_text}
                    topic={request.topic}
                    scheduledAt={request.scheduled_at}
                    durationMinutes={request.duration_minutes}
                    people={request.participant_count}
                    status={request.status}
                    pendingOffers={pendingOffers(request)}
                  />
                ))
              )}
            </section>

            <section aria-labelledby="proximas-sesiones" className="space-y-3">
              <SectionHeader id="proximas-sesiones" title="Próximas sesiones" />
              {home.upcomingSessions.length === 0 ? (
                <Card className="text-center text-xs text-muted">Cuando un tutor confirme, tu sesión aparecerá aquí.</Card>
              ) : (
                home.upcomingSessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    sessionId={session.id}
                    tutorName={session.tutor?.full_name ?? "Tutor"}
                    tutorCompleted={session.tutorCompleted}
                    subject={session.request.subject_text}
                    scheduledAt={session.scheduled_at}
                    location={session.location}
                  />
                ))
              )}
            </section>
          </div>

          <PopularSubjects subjects={home.popularSubjects} />
        </div>
      )}
    </>
  );
}

function PedirTutoria() {
  return (
    <ButtonLink href="/solicitudes/nueva" size="lg" block className="shadow-cta">
      <Plus aria-hidden />
      Pedir tutoría
    </ButtonLink>
  );
}

function PopularSubjects({ subjects, className }: { subjects: string[]; className?: string }) {
  if (subjects.length === 0) return null;
  return (
    <section aria-labelledby="asignaturas-populares" className={className}>
      <SectionHeader id="asignaturas-populares" title="Asignaturas populares" />
      <ul className="mt-3 flex flex-wrap gap-2">
        {subjects.map((subject) => (
          <li key={subject}>
            <Chip href={{ pathname: "/solicitudes/nueva", query: { asignatura: subject } }}>{subject}</Chip>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HomeSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Cargando tu inicio…</span>
      <div className="bg-brand px-gutter pt-5 pb-4 lg:rounded-b-card">
        <Skeleton className="h-6 w-40 bg-white/30" />
        <Skeleton className="mt-2 h-3 w-52 bg-white/20" />
        <Skeleton className="mt-4 h-10 w-full rounded-control bg-white/15" />
      </div>
      <div className="space-y-4 px-gutter py-5 lg:px-0">
        <Skeleton className="h-14 rounded-control" />
        <Skeleton className="h-4 w-44" />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}
