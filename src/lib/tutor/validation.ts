import { z } from "zod";

export const RATE_MIN = 5000;
export const RATE_MAX = 200000;

export const rateSchema = z.coerce
  .number({ error: "Escribe tu tarifa." })
  .int({ error: "Usa un valor en pesos, sin decimales." })
  .min(RATE_MIN, { error: "La tarifa mínima es $5.000 por hora." })
  .max(RATE_MAX, { error: "La tarifa máxima es $200.000 por hora." });

/** "20.000" o "$ 20000" → 20000 */
export function parseRate(value: string) {
  return Number(value.replace(/[^\d]/g, ""));
}
