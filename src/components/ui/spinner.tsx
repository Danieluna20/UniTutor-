import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";

type SpinnerProps = {
  className?: string;
  /** Texto para lectores de pantalla. Vacío si el contexto ya lo anuncia. */
  label?: string;
};

export function Spinner({ className, label = "Cargando" }: SpinnerProps) {
  return (
    <>
      <LoaderCircle aria-hidden className={cn("size-4 motion-safe:animate-spin", className)} />
      {label ? <span className="sr-only">{label}</span> : null}
    </>
  );
}
