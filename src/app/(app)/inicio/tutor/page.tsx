import { CalendarDays, Inbox } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ModeSwitch } from "@/components/home/mode-switch";
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { LiveRefresh } from "@/components/live-refresh";
import { Badge } from "@/components/ui/badge";
import { Card, Overline, SectionHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getMyProfile } from "@/lib/auth/session";
import { getTutorHome } from "@/lib/data/tutor";
import { firstName, formatCOP, formatShortDayTime, shortName } from "@/lib/format";
import { RequestFeed } from "./request-feed";

export const metadata: Metadata = {
  title: "Modo tutor",
};

const DEFAULT_RATE = 20000;

export default function TutorHomePage() {
  return (
    <AppShell>
      <Suspense fallback={<TutorSkeleton />}>
        <TutorHome />
      </Suspense>
    </AppShell>
  );
}

async function TutorHome() {
  const profile = await getMyProfile();
  if (profile.role === "estudiante") redirect("/inicio");
  const home = await getTutorHome(profile);
  const rate = profile.hourly_rate ?? DEFAULT_RATE;

  return (
    <>
      <LiveRefresh channel={`tutor-${profile.id}`} watch={[{ table: "notifications", filter: `user_id=eq.${profile.id}` }]} />
      <AppHeader title={`Hola, ${firstName(profile.full_name)}`} subtitle={`Tutor · ${profile.semester}° semestre`} userName={profile.full_name} unreadCount={home.unread}>
        {profile.role === "ambos" ? <ModeSwitch current="tutor" /> : null}
      </AppHeader>

      <div className="space-y-6 px-gutter py-5 lg:px-0">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <Overline>Tus asignaturas</Overline>
            <p className="text-2xs text-muted">
              Tarifa: <span className="text-sm font-bold text-brand">{formatCOP(rate)}</span>/h
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {home.subjects.length > 0 ? (
              home.subjects.map((subject) => (
                <Badge key={subject.id} tone="brand" className="px-3 py-1 text-xs">
                  {subject.name}
                </Badge>
              ))
            ) : (
              <p className="text-xs text-muted">Aún no declaras asignaturas. Igual recibes todas las solicitudes de tu carrera.</p>
            )}
            <Link href="/perfil#tutor" className="ml-auto text-xs font-semibold text-ink-soft underline-offset-2 hover:underline">
              Editar
            </Link>
          </div>
        </Card>

        {home.requests.length === 0 ? (
          <Card className="p-0">
            <EmptyState
              icon={<Inbox />}
              title="No hay solicitudes por ahora."
              description="Te avisaremos cuando un estudiante de tu carrera, de un semestre menor, pida una tutoría."
            />
          </Card>
        ) : (
          <RequestFeed requests={home.requests} subjects={home.subjects.map((s) => s.name)} rate={rate} />
        )}

        <section aria-labelledby="proximas-tutorias" className="space-y-3">
          <SectionHeader id="proximas-tutorias" title="Mis próximas tutorías" />
          {home.upcoming.length === 0 ? (
            <Card className="text-center text-xs text-muted">No tienes sesiones programadas.</Card>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {home.upcoming.map((session) => (
                <li key={session.id}>
                  <Link href={`/sesiones/${session.id}`} className="block rounded-card border border-line bg-surface p-4 shadow-card hover:border-brand-muted">
                    <p className="text-2xs font-semibold text-brand">{session.request?.subject_text}</p>
                    <p className="text-sm font-bold text-ink">{session.request?.topic}</p>
                    <p className="text-2xs text-muted">Estudiante: {shortName(session.student?.full_name ?? "")}</p>
                    <div className="mt-3 flex items-center justify-between rounded-field bg-canvas px-3 py-2.5 text-2xs">
                      <span className="flex items-center gap-1.5 text-muted">
                        <CalendarDays aria-hidden className="size-3.5" />
                        {formatShortDayTime(session.scheduled_at)}
                      </span>
                      <span className="font-bold text-success-strong">+{formatCOP(session.total_cost ?? 0)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function TutorSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Cargando solicitudes…</span>
      <div className="bg-brand px-gutter pt-5 pb-4 lg:rounded-b-card">
        <Skeleton className="h-6 w-40 bg-white/30" />
        <Skeleton className="mt-2 h-3 w-36 bg-white/20" />
        <Skeleton className="mt-4 h-10 w-full rounded-control bg-white/15" />
      </div>
      <div className="space-y-3 px-gutter py-5 lg:px-0">
        <Skeleton className="h-24 rounded-card" />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}
