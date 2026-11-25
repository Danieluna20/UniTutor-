import { z } from "zod";
import { ALLOWED_EMAIL_DOMAINS, MAIN_EMAIL_DOMAIN } from "@/lib/auth/validation";
import { CAREERS } from "@/lib/careers";

export const DURATIONS = [
  { value: 60, label: "1 h" },
  { value: 90, label: "1,5 h" },
  { value: 120, label: "2 h" },
] as const;

/** Máximo de amigos invitados (6 personas por tutoría contando al organizador). */
export const MAX_INVITES = 5;
export const MIN_LEAD_MINUTES = 30;
export const MAX_DAYS_AHEAD = 60;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const collapse = (value: string) => value.replace(/\s+/g, " ");

export const inviteEmail = z
  .string()
  .trim()
  .toLowerCase()
  .regex(EMAIL_PATTERN, { error: "Escribe un correo válido." })
  .refine((value) => ALLOWED_EMAIL_DOMAINS.includes(value.split("@")[1] ?? ""), {
    error: `Invita con el correo institucional (@${MAIN_EMAIL_DOMAIN}).`,
  });

export const requestSchema = z
  .object({
    career_id: z.coerce
      .number({ error: "Elige la carrera." })
      .int()
      .refine((id) => CAREERS.some((career) => career.id === id), { error: "Elige la carrera." }),
    subject_text: z
      .string({ error: "Escribe la asignatura." })
      .trim()
      .min(3, { error: "Escribe la asignatura (mínimo 3 caracteres)." })
      .max(80, { error: "Usa máximo 80 caracteres." })
      .transform(collapse),
    topic: z
      .string({ error: "Escribe el tema." })
      .trim()
      .min(3, { error: "Escribe el tema (mínimo 3 caracteres)." })
      .max(120, { error: "Usa máximo 120 caracteres." })
      .transform(collapse),
    description: z
      .string()
      .trim()
      .max(200, { error: "Usa máximo 200 caracteres." })
      .optional()
      .transform((value) => value || undefined),
    date: z.string({ error: "Elige la fecha." }).regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Elige la fecha." }),
    time: z.string({ error: "Elige la hora." }).regex(/^\d{2}:\d{2}$/, { error: "Elige la hora." }),
    duration_minutes: z.coerce
      .number({ error: "Elige la duración." })
      .refine((value) => DURATIONS.some((d) => d.value === value), { error: "Elige la duración." }),
    invites: z
      .array(inviteEmail)
      .max(MAX_INVITES, { error: `Puedes invitar hasta ${MAX_INVITES} amigos.` })
      .default([])
      .refine((list) => new Set(list).size === list.length, { error: "Hay correos repetidos." }),
  })
  .superRefine((data, ctx) => {
    const at = new Date(`${data.date}T${data.time}:00-05:00`).getTime();
    if (Number.isNaN(at)) {
      ctx.addIssue({ code: "custom", path: ["date"], message: "Elige una fecha válida." });
      return;
    }
    if (at < Date.now() + MIN_LEAD_MINUTES * 60_000) {
      ctx.addIssue({
        code: "custom",
        path: ["time"],
        message: `Elige una hora con al menos ${MIN_LEAD_MINUTES} minutos de anticipación.`,
      });
    }
    if (at > Date.now() + MAX_DAYS_AHEAD * 86_400_000) {
      ctx.addIssue({ code: "custom", path: ["date"], message: `Elige una fecha dentro de los próximos ${MAX_DAYS_AHEAD} días.` });
    }
  });

/** Fechas mínima y máxima para el selector de fecha (hora de Bogotá). */
export function requestDateBounds(now = Date.now()) {
  const day = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date(ms));
  return { minDate: day(now), maxDate: day(now + MAX_DAYS_AHEAD * 86_400_000) };
}

/** Lee el formulario de nueva solicitud (los invitados son campos repetidos). */
export function requestInput(data: FormData): Record<string, unknown> & { invites: string[] } {
  return { ...Object.fromEntries(data), invites: data.getAll("invites").map(String) };
}
