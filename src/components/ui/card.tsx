import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article" | "li";
};

/** Tarjeta blanca con borde suave y radio de 12 px. */
export function Card({ as: Tag = "div", className, ...props }: CardProps) {
  return <Tag className={cn("rounded-card border border-line bg-surface p-4 shadow-card", className)} {...props} />;
}

/** Título pequeño en mayúsculas dentro de tarjetas ("RESUMEN DE SOLICITUD"). */
export function Overline({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("text-2xs font-semibold tracking-wider text-muted uppercase", className)}>{children}</p>;
}

/** Recuadro gris para pares etiqueta/valor ("Fecha y hora", "Lugar"). */
export function InfoTile({ label, value, className }: { label: ReactNode; value: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-field bg-canvas px-3 py-2.5", className)}>
      <p className="text-2xs text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}

/** Encabezado de sección de una pantalla ("Mis solicitudes activas" + "Ver todas"). */
export function SectionHeader({
  title,
  action,
  className,
  id,
}: {
  title: ReactNode;
  action?: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <h2 id={id} className="text-[0.9375rem] font-bold text-ink">
        {title}
      </h2>
      {action}
    </div>
  );
}
