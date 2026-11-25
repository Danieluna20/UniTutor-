import { Compass } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-gutter">
      <EmptyState
        icon={<Compass />}
        title="No encontramos esta página"
        description="Puede que el enlace esté mal escrito o que esta sección todavía no exista."
        action={
          <ButtonLink href="/" block>
            Volver al inicio
          </ButtonLink>
        }
      />
    </main>
  );
}
