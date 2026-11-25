import { MailCheck } from "lucide-react";
import type { Metadata } from "next";
import { TopBar } from "@/components/layout/top-bar";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ResendForm } from "./resend-form";

export const metadata: Metadata = {
  title: "Revisa tu correo",
};

export default function ConfirmEmailPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <TopBar title="Confirma tu correo" backHref="/login" backIcon="close" align="center" />
      <main className="mx-auto w-full max-w-md px-gutter py-8">
        <div className="flex flex-col items-center text-center">
          <div className="grid size-22 place-items-center rounded-full bg-success-tint text-success ring-8 ring-success-soft">
            <MailCheck aria-hidden className="size-10" />
          </div>
          <h1 className="mt-6 text-xl font-bold text-ink">¡Revisa tu correo!</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Te enviamos un enlace para confirmar tu cuenta. Ábrelo y entrarás directo a UniTutor.
          </p>
        </div>

        <Card className="mt-6 text-xs leading-relaxed text-ink-soft">
          <ul className="list-disc space-y-1.5 pl-4">
            <li>Si no lo ves en unos minutos, revisa la carpeta de spam o promociones.</li>
            <li>Ábrelo en el mismo dispositivo donde te registraste.</li>
            <li>Si el enlace venció, pide uno nuevo aquí abajo.</li>
          </ul>
        </Card>

        <Card className="mt-4">
          <p className="mb-4 text-sm font-semibold text-ink">¿No te llegó?</p>
          <ResendForm />
        </Card>

        <ButtonLink href="/login" variant="ghost" block className="mt-4">
          Volver a iniciar sesión
        </ButtonLink>
      </main>
    </div>
  );
}
