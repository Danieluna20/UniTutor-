import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TopBar } from "@/components/layout/top-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyProfile } from "@/lib/auth/session";
import { requestDateBounds } from "@/lib/requests/validation";
import { createClient } from "@/lib/supabase/server";
import { NewRequestForm } from "./new-request-form";

export const metadata: Metadata = {
  title: "Nueva solicitud",
};

export default function NewRequestPage({ searchParams }: PageProps<"/solicitudes/nueva">) {
  return (
    <div className="min-h-dvh bg-canvas">
      <TopBar title="Nueva solicitud" backHref="/inicio" />
      <main className="mx-auto w-full max-w-xl px-gutter pt-5 pb-10">
        <Suspense fallback={<FormSkeleton />}>
          <Form searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/solicitudes/nueva">, "searchParams">) {
  const [profile, params] = await Promise.all([getMyProfile(), searchParams]);
  if (profile.role === "tutor") redirect("/inicio/tutor");

  const supabase = await createClient();
  const { data: popular } = await supabase.rpc("popular_subjects", { p_career_id: profile.career_id, p_limit: 20 });
  const asignatura = typeof params.asignatura === "string" ? params.asignatura.slice(0, 80) : "";
  const { minDate, maxDate } = requestDateBounds();

  return (
    <NewRequestForm
      careerId={profile.career_id}
      ownEmail={profile.email}
      defaultSubject={asignatura}
      subjectSuggestions={(popular ?? []).map((row) => row.subject)}
      minDate={minDate}
      maxDate={maxDate}
    />
  );
}

function FormSkeleton() {
  return (
    <div className="space-y-5" role="status">
      <span className="sr-only">Cargando formulario…</span>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="space-y-1.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-11 rounded-field" />
        </div>
      ))}
      <Skeleton className="h-14 rounded-control" />
    </div>
  );
}
