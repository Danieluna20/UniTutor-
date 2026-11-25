import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * `app`: campos dentro de la app (fondo blanco, borde, etiqueta en mayúsculas).
 * `auth`: pantallas de acceso (relleno gris, sin borde, etiqueta normal que
 * hereda el color del fondo).
 */
export type FieldTone = "app" | "auth";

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
  const hintId = hint ? `${id}-ayuda` : undefined;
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
          className={
            tone === "app"
              ? "text-2xs font-bold tracking-wide text-muted uppercase"
              : "text-xs font-medium"
          }
        >
          {label}
        </label>
        {aside ? <span className="text-2xs text-muted">{aside}</span> : null}
      </div>
      {children}
      {hint ? (
        <p id={hintId} className={cn("text-2xs", tone === "app" ? "text-muted" : "opacity-80")}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-2xs font-medium text-danger">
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
      : "h-12 rounded-field border border-transparent bg-field px-4 focus:border-brand focus:bg-white focus:ring-3 focus:ring-white/30",
    invalid && "border-danger focus:border-danger focus:ring-danger/15",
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
          className={cn(controlClasses(tone, Boolean(error)), "appearance-none pr-10")}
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
