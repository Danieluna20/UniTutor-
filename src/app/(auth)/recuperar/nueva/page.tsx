import { LockKeyhole } from "lucide-react";
import type { Metadata } from "next";
import { TopBar } from "@/components/layout/top-bar";
import { Card } from "@/components/ui/card";
import { NewPasswordForm } from "./new-password-form";

export const metadata: Metadata = {
  title: "Nueva contraseña",
};

// Se llega aquí desde el enlace del correo (la sesión ya está abierta).
export default function NewPasswordPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <TopBar title="Nueva contraseña" />
      <main className="mx-auto w-full max-w-md px-gutter py-8">
        <div className="flex flex-col items-center text-center">
          <div className="grid size-22 place-items-center rounded-full bg-brand-soft text-brand">
            <LockKeyhole aria-hidden className="size-10" />
          </div>
          <h1 className="mt-6 text-xl font-bold text-ink">Crea una contraseña nueva</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">Úsala la próxima vez que inicies sesión.</p>
        </div>
        <Card className="mt-6">
          <NewPasswordForm />
        </Card>
      </main>
    </div>
  );
}
