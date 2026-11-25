"use client";

import { RotateCw } from "lucide-react";
import { useEffect } from "react";
import { ErrorState } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";

// Pantalla de error para fallos inesperados al cargar una ruta.
export default function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-gutter">
      <ErrorState
        description="Ocurrió un error inesperado. Puedes intentarlo de nuevo o volver al inicio."
        action={
          <div className="flex flex-col gap-2">
            <Button block onClick={() => retry()}>
              <RotateCw aria-hidden />
              Reintentar
            </Button>
            <ButtonLink href="/" variant="ghost" block>
              Volver al inicio
            </ButtonLink>
          </div>
        }
      />
    </main>
  );
}
