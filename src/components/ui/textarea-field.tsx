"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FieldFrame, controlClasses, fieldIds, type FieldTone } from "./field";

type TextareaFieldProps = Omit<ComponentProps<"textarea">, "className"> & {
  name: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  tone?: FieldTone;
  className?: string;
};

/** Área de texto con contador de caracteres cuando tiene `maxLength` (p. ej. "75/200"). */
export function TextareaField({
  label,
  hint,
  error,
  tone,
  className,
  id,
  name,
  maxLength,
  defaultValue,
  onChange,
  rows = 3,
  ...props
}: TextareaFieldProps) {
  const fieldId = id ?? name;
  const { describedBy } = fieldIds(fieldId, hint, error);
  const [length, setLength] = useState(String(props.value ?? defaultValue ?? "").length);

  return (
    <FieldFrame
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      tone={tone}
      className={className}
      aside={maxLength ? <span aria-live="polite">{`${length}/${maxLength}`}</span> : undefined}
    >
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        maxLength={maxLength}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => {
          setLength(event.target.value.length);
          onChange?.(event);
        }}
        className={cn(controlClasses(tone, Boolean(error)), "h-auto resize-none py-2.5 leading-relaxed")}
        {...props}
      />
    </FieldFrame>
  );
}
