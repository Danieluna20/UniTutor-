import { z } from "zod";
import { CAREERS } from "@/lib/careers";

/** Dominios aceptados para registrarse (la base de datos también lo valida). */
export const ALLOWED_EMAIL_DOMAINS = (process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS ?? "correo.unicordoba.edu.co")
  .split(",")
  .map((domain) => domain.trim().toLowerCase())
  .filter(Boolean);

export const MAIN_EMAIL_DOMAIN = ALLOWED_EMAIL_DOMAINS[0];

export const ROLES = [
  { value: "estudiante", label: "Estudiante: quiero pedir tutorías" },
  { value: "tutor", label: "Tutor: quiero dar tutorías" },
  { value: "ambos", label: "Ambos" },
] as const;

export const SEMESTERS = Array.from({ length: 12 }, (_, i) => i + 1);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const email = z
  .string({ error: "Escribe tu correo." })
  .trim()
  .toLowerCase()
  .min(1, { error: "Escribe tu correo." })
  .regex(EMAIL_PATTERN, { error: "Escribe un correo válido." });

const institutionalEmail = email.refine(
  (value) => ALLOWED_EMAIL_DOMAINS.includes(value.split("@")[1] ?? ""),
  { error: `Usa tu correo institucional (@${MAIN_EMAIL_DOMAIN}).` },
);

// Igual a la regla de Supabase Auth: 8+ caracteres con letras y números.
export const password = z
  .string({ error: "Escribe una contraseña." })
  .min(8, { error: "Usa al menos 8 caracteres." })
  .max(72, { error: "Usa máximo 72 caracteres." })
  .regex(/[A-Za-z]/, { error: "Incluye al menos una letra." })
  .regex(/\d/, { error: "Incluye al menos un número." });

export const loginSchema = z.object({
  email,
  password: z.string({ error: "Escribe tu contraseña." }).min(1, { error: "Escribe tu contraseña." }),
});

export const registerSchema = z
  .object({
    full_name: z
      .string({ error: "Escribe tu nombre completo." })
      .trim()
      .min(3, { error: "Escribe tu nombre completo." })
      .max(80, { error: "Usa máximo 80 caracteres." })
      .regex(/^[\p{L}][\p{L}\s'.-]*$/u, { error: "Usa solo letras y espacios." })
      .transform((value) => value.replace(/\s+/g, " ")),
    email: institutionalEmail,
    career_id: z.coerce
      .number({ error: "Elige tu carrera." })
      .int()
      .refine((id) => CAREERS.some((career) => career.id === id), { error: "Elige tu carrera." }),
    semester: z.coerce
      .number({ error: "Elige tu semestre." })
      .int()
      .min(1, { error: "Elige tu semestre." })
      .max(12, { error: "Elige tu semestre." }),
    role: z.enum(["estudiante", "tutor", "ambos"], { error: "Elige tu rol." }),
    password,
    password_confirm: z.string({ error: "Repite la contraseña." }),
  })
  .refine((data) => data.password === data.password_confirm, {
    path: ["password_confirm"],
    error: "Las contraseñas no coinciden.",
  });

export const emailOnlySchema = z.object({ email });

export const newPasswordSchema = z
  .object({ password, password_confirm: z.string({ error: "Repite la contraseña." }) })
  .refine((data) => data.password === data.password_confirm, {
    path: ["password_confirm"],
    error: "Las contraseñas no coinciden.",
  });

export type FieldErrors = Partial<Record<string, string>>;

/** Primer mensaje de error de cada campo. */
export function fieldErrorsOf(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

/** Estado que devuelven las acciones de los formularios de acceso. */
export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  /** Código de error de Supabase Auth, para mostrar acciones extra. */
  code?: string;
  fieldErrors?: FieldErrors;
  /** Valores enviados (nunca contraseñas) para no vaciar el formulario. */
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

/** Ruta interna segura para redirigir después de iniciar sesión. */
export function safeNextPath(value: unknown) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : "/inicio";
}
