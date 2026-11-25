import { Construction, LogOut } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut } from "@/lib/auth/actions";
import { getMyProfile } from "@/lib/auth/session";
import { careerName } from "@/lib/careers";

export const metadata: Metadata = {
  title: "Inicio",
};

// Provisional (Fase 2): confirma que la sesión funciona. La pantalla real
// "Inicio del estudiante / tutor" se construye en la Fase 3.
export default function InicioPage() {
  return (
    <AppShell>
      <Suspense fallback={<HeaderSkeleton />}>
        <Greeting />
      </Suspense>
      <div className="px-gutter py-6 lg:px-0">
        <Card className="p-0">
          <EmptyState
            icon={<Construction />}
            title="Ya iniciaste sesión"
            description="El inicio con tus solicitudes y tutorías llega en la Fase 3."
            action={
              <form action={signOut}>
                <Button type="submit" variant="secondary" block>
                  <LogOut aria-hidden />
                  Cerrar sesión
                </Button>
              </form>
            }
          />
        </Card>
      </div>
    </AppShell>
  );
}

async function Greeting() {
  const profile = await getMyProfile();
  const firstName = profile.full_name.split(" ")[0];
  return (
    <AppHeader
      title={`Hola, ${firstName}`}
      subtitle={`${careerName(profile.career_id)} · ${profile.semester}° sem.`}
      userName={profile.full_name}
    />
  );
}

function HeaderSkeleton() {
  return (
    <div className="bg-brand px-gutter pt-5 pb-4 lg:rounded-b-card" role="status">
      <span className="sr-only">Cargando tu perfil…</span>
      <Skeleton className="h-6 w-40 bg-white/30" />
      <Skeleton className="mt-2 h-3 w-52 bg-white/20" />
    </div>
  );
}
