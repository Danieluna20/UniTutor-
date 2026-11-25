import { KeyRound } from "lucide-react";
import type { Metadata } from "next";
import { TopBar } from "@/components/layout/top-bar";
import { Card } from "@/components/ui/card";
import { ResetRequestForm } from "./reset-request-form";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
};

export default function RecoverPasswordPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <TopBar title="Recuperar contraseña" backHref="/login" />
      <main className="mx-auto w-full max-w-md px-gutter py-8">
        <div className="flex flex-col items-center text-center">
          <div className="grid size-22 place-items-center rounded-full bg-brand-soft text-brand">
            <KeyRound aria-hidden className="size-10" />
          </div>
          <h1 className="mt-6 text-xl font-bold text-ink">¿Olvidaste la contraseña?</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Escribe el correo con el que te registraste y te enviaremos un enlace para crear una nueva.
          </p>
        </div>
        <Card className="mt-6">
          <ResetRequestForm />
        </Card>
      </main>
    </div>
  );
}
