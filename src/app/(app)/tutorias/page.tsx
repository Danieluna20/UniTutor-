import { BookOpen, History, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { TutoriaCard } from "@/components/requests/tutoria-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { getMyProfile } from "@/lib/auth/session";
import { getMyTutorias, type TutoriaItem } from "@/lib/data/student";

export const metadata: Metadata = {
  title: "Mis tutorías",
};

export default function TutoriasPage() {
  return (
    <AppShell>
      <Suspense fallback={<TutoriasSkeleton />}>
        <Tutorias />
      </Suspense>
    </AppShell>
  );
}

async function Tutorias() {
  const profile = await getMyProfile();
  const { upcoming, history } = await getMyTutorias(profile);
  const canRequest = profile.role !== "tutor";

  return (
    <Tabs
      label="Mis tutorías"
      tabs={[
        {
          id: "proximas",
          label: `Próximas (${upcoming.length})`,
          content: (
            <List
              items={upcoming}
              empty={
                <EmptyState
                  icon={<BookOpen />}
                  title="Aún no tienes tutorías programadas"
                  description="Cuando solicites una tutoría o aceptes ayudar a un compañero, aparecerá aquí."
                  action={
                    canRequest ? (
                      <ButtonLink href="/solicitudes/nueva" size="lg" block>
                        <Plus aria-hidden />
                        Pedir tutoría
                      </ButtonLink>
                    ) : undefined
                  }
                />
              }
            />
          ),
        },
        {
          id: "historial",
          label: `Historial (${history.length})`,
          content: (
            <List
              items={history}
              empty={<EmptyState icon={<History />} title="Sin historial todavía" description="Las tutorías completadas o canceladas aparecerán aquí." />}
            />
          ),
        },
      ]}
      top={
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl font-bold">Mis tutorías</h1>
            {canRequest ? (
              <Link
                href="/solicitudes/nueva"
                className="inline-flex h-8 items-center gap-1 rounded-full bg-white/15 px-3 text-xs font-semibold hover:bg-white/25"
              >
                <Plus aria-hidden className="size-3.5" />
                Nueva
              </Link>
            ) : null}
          </div>
      }
    />
  );
}

function List({ items, empty }: { items: TutoriaItem[]; empty: React.ReactNode }) {
  if (items.length === 0) return <div className="px-gutter py-8 lg:px-0">{empty}</div>;
  return (
    <ul className="grid gap-3 px-gutter py-5 md:grid-cols-2 lg:px-0">
      {items.map((item) => (
        <li key={item.key}>
          <TutoriaCard item={item} />
        </li>
      ))}
    </ul>
  );
}

function TutoriasSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Cargando tus tutorías…</span>
      <div className="h-28 bg-brand lg:rounded-b-card" />
      <div className="space-y-3 px-gutter py-5 lg:px-0">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}
