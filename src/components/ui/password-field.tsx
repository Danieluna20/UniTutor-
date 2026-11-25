"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FieldFrame, controlClasses, fieldIds, type FieldTone } from "./field";

type PasswordFieldProps = Omit<ComponentProps<"input">, "className" | "type"> & {
  name: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  tone?: FieldTone;
  className?: string;
};

/** Campo de contraseña con botón para mostrar u ocultar lo escrito. */
export function PasswordField({ label, hint, error, tone, className, id, name, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const fieldId = id ?? name;
  const { describedBy } = fieldIds(fieldId, hint, error);
  const Icon = visible ? EyeOff : Eye;

  return (
    <FieldFrame id={fieldId} label={label} hint={hint} error={error} tone={tone} className={className}>
      <div className="relative">
        <input
          id={fieldId}
          name={name}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(controlClasses(tone, Boolean(error)), "pr-12")}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          aria-controls={fieldId}
          className="absolute top-1/2 right-1.5 grid size-10 -translate-y-1/2 place-items-center rounded-field text-muted hover:text-ink"
        >
          <Icon aria-hidden className="size-5" />
        </button>
      </div>
    </FieldFrame>
  );
}
