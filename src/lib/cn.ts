import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge debe conocer los tokens propios (globals.css) para resolver
// conflictos correctamente, p. ej. `rounded-card` frente a `rounded-full`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["2xs"],
      radius: ["card", "control", "field"],
      shadow: ["card", "cta", "sheet"],
      spacing: ["gutter"],
    },
  },
});

/** Une clases condicionales y resuelve conflictos de Tailwind. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
