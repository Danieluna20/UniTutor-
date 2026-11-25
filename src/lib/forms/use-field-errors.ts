"use client";

import { useState, type FormEvent } from "react";
import type { ZodType } from "zod";
import { fieldErrorsOf, type FieldErrors, type FormState } from "./form-state";

/** Convierte el formulario en el objeto que valida el esquema. */
export type FormInput = (data: FormData) => Record<string, unknown>;

const defaultInput: FormInput = (data) => Object.fromEntries(data);

/**
 * Validación en el navegador con el mismo esquema que usa el servidor:
 * evita un viaje al servidor si el formulario tiene errores y lleva el foco
 * al primer campo inválido. Los errores del servidor se muestran hasta que
 * la persona vuelve a editar ese campo.
 */
export function useFieldErrors(schema: ZodType, state: FormState, toInput: FormInput = defaultInput) {
  const [client, setClient] = useState<FieldErrors>({});
  const [edited, setEdited] = useState<{ source: FormState; fields: string[] }>({ source: state, fields: [] });
  const editedFields = edited.source === state ? edited.fields : [];
  const server = state.fieldErrors ?? {};

  function errorFor(name: string) {
    return client[name] ?? (editedFields.includes(name) ? undefined : server[name]);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const result = schema.safeParse(toInput(new FormData(form)));
    if (result.success) {
      setClient({});
      return;
    }
    event.preventDefault();
    const errors = fieldErrorsOf(result.error);
    setClient(errors);
    const first = Object.keys(errors)[0];
    if (first) form.querySelector<HTMLElement>(`[name="${first}"], [data-field="${first}"]`)?.focus();
  }

  /** Quita el error de un campo cuando la persona lo edita. */
  function clearError(name: string) {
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

  function onChange(event: FormEvent<HTMLFormElement>) {
    const target = event.target as HTMLInputElement;
    const name = target.dataset.field ?? target.name;
    if (name) clearError(name);
  }

  return { errorFor, onSubmit, onChange, clearError };
}
