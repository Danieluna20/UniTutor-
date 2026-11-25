import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AppNav } from "./app-nav";

/**
 * Marco de las pantallas con navegación. Deja espacio para la barra inferior
 * en celular y para la barra lateral en escritorio, y limita el ancho del
 * contenido para que no se estire en pantallas grandes.
 */
export function AppShell({ children, className, navCurrent }: { children: ReactNode; className?: string; navCurrent?: string }) {
  return (
    <div className="min-h-dvh lg:pl-60">
      <div className={cn("mx-auto w-full max-w-5xl pb-[calc(4rem+env(safe-area-inset-bottom))] lg:px-6 lg:pb-10", className)}>
        {children}
      </div>
      <AppNav current={navCurrent} />
    </div>
  );
}
