import type { ZodError } from "zod";

export type FieldErrors = Partial<Record<string, string>>;

/** Primer mensaje de error de cada campo. */
export function fieldErrorsOf(error: ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

/** Estado que devuelven las acciones de servidor de los formularios. */
export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  /** Código de error (p. ej. de Supabase Auth), para mostrar acciones extra. */
  code?: string;
  fieldErrors?: FieldErrors;
  /** Valores enviados (nunca contraseñas) para no vaciar el formulario. */
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };
