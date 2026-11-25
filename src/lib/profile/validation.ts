import { z } from "zod";
import { CAREERS } from "@/lib/careers";

export const profileSchema = z.object({
  full_name: z
    .string({ error: "Escribe tu nombre completo." })
    .trim()
    .min(3, { error: "Escribe tu nombre completo." })
    .max(80, { error: "Usa máximo 80 caracteres." })
    .regex(/^[\p{L}][\p{L}\s'.-]*$/u, { error: "Usa solo letras y espacios." })
    .transform((value) => value.replace(/\s+/g, " ")),
  career_id: z.coerce
    .number({ error: "Elige tu carrera." })
    .int()
    .refine((id) => CAREERS.some((career) => career.id === id), { error: "Elige tu carrera." }),
  semester: z.coerce.number({ error: "Elige tu semestre." }).int().min(1, { error: "Elige tu semestre." }).max(12, { error: "Elige tu semestre." }),
  role: z.enum(["estudiante", "tutor", "ambos"], { error: "Elige tu rol." }),
});

/**
 * Número de WhatsApp en formato internacional (E.164). Acepta "310 482 9104",
 * "+57 310 482 9104" o "573104829104"; los números de 10 dígitos que empiezan
 * por 3 se toman como celulares de Colombia. Vacío = sin número.
 */
export function normalizePhone(raw: string): { ok: true; value: string | null } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  const digits = trimmed.replace(/\D/g, "");
  let value: string;
  if (digits.length === 10 && digits.startsWith("3")) value = `+57${digits}`;
  else if (trimmed.startsWith("+") || digits.length > 10) value = `+${digits}`;
  else return { ok: false, error: "Escribe un celular de 10 dígitos (p. ej. 310 482 9104)." };
  if (!/^\+[1-9]\d{7,14}$/.test(value)) return { ok: false, error: "Ese número no parece válido." };
  return { ok: true, value };
}

/** "+573104829104" → "+57 310 482 9104" */
export function formatPhone(value: string | null) {
  if (!value) return "";
  const match = value.match(/^\+57(\d{3})(\d{3})(\d{4})$/);
  return match ? `+57 ${match[1]} ${match[2]} ${match[3]}` : value;
}

export const subjectSchema = z
  .string({ error: "Escribe la asignatura." })
  .trim()
  .min(3, { error: "Escribe la asignatura (mínimo 3 caracteres)." })
  .max(80, { error: "Usa máximo 80 caracteres." })
  .transform((value) => value.replace(/\s+/g, " "));
