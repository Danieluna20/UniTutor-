import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type AlertTone = "info" | "success" | "warning" | "error";

const tones: Record<AlertTone, { box: string; icon: ReactNode }> = {
  info: { box: "border-brand-muted/60 bg-brand-soft text-ink-soft [&>svg]:text-brand", icon: <Info aria-hidden /> },
  success: { box: "border-success-line bg-success-soft text-success-strong", icon: <CircleCheck aria-hidden /> },
  warning: { box: "border-warning-line bg-warning-soft text-warning", icon: <TriangleAlert aria-hidden /> },
  error: { box: "border-danger/20 bg-danger-soft text-danger", icon: <CircleAlert aria-hidden /> },
};

type InlineAlertProps = {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
};

/**
 * Mensaje dentro de la pantalla ("La tarifa la fija cada tutor…").
 * Los errores se anuncian a lectores de pantalla.
 */
export function InlineAlert({ tone = "info", title, children, className }: InlineAlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex gap-2.5 rounded-card border p-3 text-xs leading-relaxed [&>svg]:mt-px [&>svg]:size-4 [&>svg]:shrink-0", tones[tone].box, className)}
    >
      {tones[tone].icon}
      <div>
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div>{children}</div> : null}
      </div>
    </div>
  );
}

type ErrorStateProps = {
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
};

/** Error a pantalla completa o de sección, con acción para reintentar. */
export function ErrorState({
  title = "Algo salió mal",
  description = "No pudimos cargar esta información. Revisa tu conexión e inténtalo de nuevo.",
  action,
  className,
}: ErrorStateProps) {
  return (
    <div role="alert" className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
      <div className="grid size-22 place-items-center rounded-full bg-danger-soft text-danger [&_svg]:size-10">
        <CircleAlert aria-hidden />
      </div>
      <h2 className="mt-5 text-[0.9375rem] font-bold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted">{description}</p>
      {action ? <div className="mt-6 w-full max-w-xs">{action}</div> : null}
    </div>
  );
}
