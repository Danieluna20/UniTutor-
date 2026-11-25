import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";

export type ButtonVariant =
  | "primary" // acción principal (índigo)
  | "secondary" // borde gris, fondo blanco ("Ver", "Cancelar")
  | "success" // confirmar del lado del tutor ("Aceptar tutoría")
  | "soft" // índigo suave ("Ver detalle")
  | "light" // gris claro sobre fondo de marca ("Comenzar")
  | "dark" // acción compacta oscura ("Invitar", "Guardar")
  | "danger" // acción destructiva en texto ("Cancelar solicitud")
  | "ghost"; // acción terciaria en texto ("Rechazar", "Omitir por ahora")

export type ButtonSize = "sm" | "md" | "lg";

type StyleProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Ocupa todo el ancho disponible. */
  block?: boolean;
};

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-strong",
  secondary: "border border-line bg-surface text-ink hover:bg-canvas",
  success: "bg-success text-white hover:bg-success-strong",
  soft: "bg-brand-soft text-brand hover:bg-brand-muted/60",
  light: "bg-field font-normal text-ink hover:bg-white",
  dark: "bg-ink text-white hover:bg-ink-soft",
  danger: "text-danger hover:bg-danger-soft",
  ghost: "text-muted hover:bg-ink/5 hover:text-ink",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-11 px-4 text-sm",
  lg: "h-14 px-6 text-base",
};

export function buttonClasses({ variant = "primary", size = "md", block, className }: StyleProps & { className?: string }) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-colors select-none",
    "disabled:pointer-events-none disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60",
    "[&_svg]:size-5 [&_svg]:shrink-0",
    variants[variant],
    sizes[size],
    block && "w-full",
    className,
  );
}

type ButtonProps = ComponentProps<"button"> &
  StyleProps & {
    /** Muestra un indicador y desactiva el botón mientras se procesa. */
    loading?: boolean;
  };

export function Button({
  variant,
  size,
  block,
  loading = false,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, block, className })}
      {...props}
    >
      {loading ? <Spinner label="" /> : null}
      {children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & StyleProps;

export function ButtonLink({ variant, size, block, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, block, className })} {...props} />;
}
