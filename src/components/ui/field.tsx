import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * `app`: campos dentro de la app (fondo blanco, borde, etiqueta en mayúsculas).
 * `auth`: pantallas de acceso sobre fondo claro (relleno gris, sin borde).
 * `brand`: pantallas de acceso sobre fondo índigo (etiqueta blanca y errores
 * en ámbar, que sí contrastan con el índigo).
 */
export type FieldTone = "app" | "auth" | "brand";

type FieldFrameProps = {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  tone?: FieldTone;
  /** Contenido a la derecha de la etiqueta, p. ej. "Opcional" o un contador. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function fieldIds(id: string, hint?: ReactNode, error?: string) {
  // Con error visible, la ayuda se oculta para no repetir información.
  const hintId = hint && !error ? `${id}-ayuda` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return { hintId, errorId, describedBy };
}

export function FieldFrame({ id, label, hint, error, tone = "app", aside, className, children }: FieldFrameProps) {
  const { hintId, errorId } = fieldIds(id, hint, error);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={id}
          className={cn(
            tone === "app" && "text-2xs font-bold tracking-wide text-muted uppercase",
            tone === "auth" && "text-xs font-medium text-ink",
            tone === "brand" && "text-xs font-medium text-white",
          )}
        >
          {label}
        </label>
        {aside ? <span className={cn("text-2xs", tone === "brand" ? "text-white/80" : "text-muted")}>{aside}</span> : null}
      </div>
      {children}
      {hint && !error ? (
        <p id={hintId} className={cn("text-2xs", tone === "brand" ? "text-white/80" : "text-muted")}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={cn("text-2xs font-semibold", tone === "brand" ? "text-warning-line" : "text-danger")}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function controlClasses(tone: FieldTone = "app", invalid = false) {
  return cn(
    "w-full min-w-0 text-sm text-ink outline-none transition-[border-color,box-shadow,background-color] placeholder:text-subtle",
    "disabled:cursor-not-allowed disabled:opacity-60",
    tone === "app"
      ? "h-11 rounded-field border border-line bg-surface px-3 focus:border-brand focus:ring-3 focus:ring-brand/15"
      : "h-14 rounded-field border-2 border-transparent bg-field px-4 focus:bg-white",
    tone === "auth" && "focus:border-brand focus:ring-3 focus:ring-brand/15",
    tone === "brand" && "focus:border-white focus:ring-3 focus:ring-white/40",
    invalid && tone !== "brand" && "border-danger focus:border-danger focus:ring-danger/15",
    invalid && tone === "brand" && "border-warning-line focus:border-warning-line",
  );
}

type BaseFieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  tone?: FieldTone;
  aside?: ReactNode;
  className?: string;
};

type TextFieldProps = BaseFieldProps & Omit<ComponentProps<"input">, "className"> & { name: string };

export function TextField({ label, hint, error, tone, aside, className, id, name, ...props }: TextFieldProps) {
  const fieldId = id ?? name;
  const { describedBy } = fieldIds(fieldId, hint, error);
  return (
    <FieldFrame id={fieldId} label={label} hint={hint} error={error} tone={tone} aside={aside} className={className}>
      <input
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={controlClasses(tone, Boolean(error))}
        {...props}
      />
    </FieldFrame>
  );
}

type SelectFieldProps = BaseFieldProps &
  Omit<ComponentProps<"select">, "className"> & {
    name: string;
    placeholder?: string;
  };

export function SelectField({
  label,
  hint,
  error,
  tone,
  aside,
  className,
  id,
  name,
  placeholder,
  children,
  ...props
}: SelectFieldProps) {
  const fieldId = id ?? name;
  const { describedBy } = fieldIds(fieldId, hint, error);
  return (
    <FieldFrame id={fieldId} label={label} hint={hint} error={error} tone={tone} aside={aside} className={className}>
      <div className="relative">
        <select
          id={fieldId}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            controlClasses(tone, Boolean(error)),
            "appearance-none pr-10",
            // Mientras no se elige nada, el texto se ve como marcador.
            "[&:has(option[value='']:checked)]:text-subtle",
          )}
          {...props}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
      </div>
    </FieldFrame>
  );
}
