import { LogOut } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Overline } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut } from "@/lib/auth/actions";
import { getMyProfile } from "@/lib/auth/session";
import { careerName } from "@/lib/careers";
import { formatPhone } from "@/lib/profile/validation";
import { createClient } from "@/lib/supabase/server";
import { PhoneForm, ProfileForm, RateForm, SubjectsForm } from "./profile-forms";

export const metadata: Metadata = {
  title: "Mi perfil",
};

export default function ProfilePage() {
  return (
    <AppShell>
      <header className="bg-brand px-gutter pt-[max(1.25rem,env(safe-area-inset-top))] pb-16 text-white lg:rounded-b-card">
        <h1 className="text-xl font-bold">Mi perfil</h1>
      </header>
      <div className="-mt-12 space-y-4 px-gutter pb-8 lg:px-6">
        <Suspense fallback={<Skeleton className="h-48 rounded-card" />}>
          <Profile />
        </Suspense>
      </div>
    </AppShell>
  );
}

async function Profile() {
  const profile = await getMyProfile();
  const supabase = await createClient();
  const isTutor = profile.role !== "estudiante";
  const [subjects, stats] = await Promise.all([
    supabase.from("tutor_subjects").select("id, name").eq("tutor_id", profile.id).order("created_at"),
    supabase.rpc("get_tutor_stats", { p_tutor_ids: [profile.id] }),
  ]);
  const completed = Number(stats.data?.[0]?.completed_sessions ?? 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
      <div className="space-y-4">
        <Card>
          <div className="flex items-center gap-3">
            <Avatar name={profile.full_name} size="xl" tone="solid" shape="rounded" />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-ink">{profile.full_name}</p>
              <p className="truncate text-2xs text-muted">
                {careerName(profile.career_id)} · {profile.semester}° semestre
              </p>
              <p className="truncate text-2xs text-muted">{profile.email}</p>
              {isTutor ? (
                <p className="text-2xs font-semibold text-success-strong">
                  {completed === 1 ? "1 sesión completada" : `${completed} sesiones completadas`}
                </p>
              ) : null}
            </div>
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <PhoneForm phone={formatPhone(profile.phone)} />
          </div>
        </Card>

        <Card>
          <Overline className="mb-4">Datos personales</Overline>
          <ProfileForm profile={profile} />
        </Card>
      </div>

      <div className="space-y-4">
        {isTutor ? (
          <Card id="tutor" className="scroll-mt-4">
            <div className="mb-4 flex items-center justify-between">
              <Overline className="text-brand">Perfil de tutor</Overline>
              <Badge tone="success">Activo</Badge>
            </div>
            <SubjectsForm subjects={subjects.data ?? []} />
            <div className="mt-5 border-t border-line pt-4">
              <RateForm rate={profile.hourly_rate} />
            </div>
          </Card>
        ) : (
          <Card className="text-xs text-ink-soft">
            <p className="font-semibold text-ink">¿Quieres dar tutorías?</p>
            <p className="mt-1">Cambia tu rol a “Tutor” o “Ambos” en tus datos personales para recibir solicitudes de estudiantes de semestres menores de tu carrera.</p>
          </Card>
        )}

        <form action={signOut}>
          <Button type="submit" variant="secondary" block>
            <LogOut aria-hidden />
            Cerrar sesión
          </Button>
        </form>
      </div>
    </div>
  );
}
