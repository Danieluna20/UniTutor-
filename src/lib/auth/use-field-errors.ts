"use client";

import { useState, type FormEvent } from "react";
import type { ZodType } from "zod";
import { fieldErrorsOf, type FieldErrors, type FormState } from "./validation";

/**
 * Validación en el navegador con el mismo esquema que usa el servidor:
 * evita un viaje al servidor si el formulario tiene errores y lleva el foco
 * al primer campo inválido. Los errores del servidor se muestran hasta que
 * la persona vuelve a editar ese campo.
 */
export function useFieldErrors(schema: ZodType, state: FormState) {
  const [client, setClient] = useState<FieldErrors>({});
  const [edited, setEdited] = useState<{ source: FormState; fields: string[] }>({ source: state, fields: [] });
  const editedFields = edited.source === state ? edited.fields : [];
  const server = state.fieldErrors ?? {};

  function errorFor(name: string) {
    return client[name] ?? (editedFields.includes(name) ? undefined : server[name]);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (result.success) {
      setClient({});
      return;
    }
    event.preventDefault();
    const errors = fieldErrorsOf(result.error);
    setClient(errors);
    const first = Object.keys(errors)[0];
    if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  function onChange(event: FormEvent<HTMLFormElement>) {
    const name = (event.target as HTMLInputElement).name;
    if (!name) return;
    setClient((current) => {
      if (!(name in current)) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    setEdited((current) => {
      const fields = current.source === state ? current.fields : [];
      return fields.includes(name) ? current : { source: state, fields: [...fields, name] };
    });
  }

  return { errorFor, onSubmit, onChange };
}
