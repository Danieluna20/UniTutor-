import { Inbox } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ModeSwitch } from "@/components/home/mode-switch";
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getMyProfile } from "@/lib/auth/session";
import { firstName } from "@/lib/format";

export const metadata: Metadata = {
  title: "Modo tutor",
};

// Provisional: el inicio del tutor (solicitudes para ti, aceptar con tarifa)
// se construye en la Fase 4.
export default function TutorHomePage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="h-36 bg-brand lg:rounded-b-card" role="status"><span className="sr-only">Cargando…</span></div>}>
        <TutorHome />
      </Suspense>
    </AppShell>
  );
}

async function TutorHome() {
  const profile = await getMyProfile();
  if (profile.role === "estudiante") redirect("/inicio");
  return (
    <>
      <AppHeader title={`Hola, ${firstName(profile.full_name)}`} subtitle="Tutor" userName={profile.full_name}>
        {profile.role === "ambos" ? <ModeSwitch current="tutor" /> : null}
      </AppHeader>
      <div className="px-gutter py-6 lg:px-0">
        <Card className="p-0">
          <EmptyState
            icon={<Inbox />}
            title="El modo tutor llega en la Fase 4"
            description="Aquí verás las solicitudes de tu carrera y podrás aceptarlas con tu tarifa."
          />
        </Card>
      </div>
    </>
  );
}
