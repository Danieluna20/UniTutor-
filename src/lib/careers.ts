/**
 * Carreras disponibles. Debe coincidir con la tabla `careers` de la
 * migración inicial (mismos ids).
 */
export const CAREERS = [
  { id: 1, name: "Ingeniería de Sistemas" },
  { id: 2, name: "Geografía" },
  { id: 3, name: "Química" },
  { id: 4, name: "Matemáticas" },
  { id: 5, name: "Física" },
  { id: 6, name: "Bacteriología" },
  { id: 7, name: "Ingeniería Mecánica" },
  { id: 8, name: "Informática" },
  { id: 9, name: "Ingeniería Industrial" },
  { id: 10, name: "Estadística" },
  { id: 11, name: "Administración y Finanzas Internacionales" },
  { id: 12, name: "Enfermería" },
  { id: 13, name: "Ingeniería Agronómica" },
] as const;

export type CareerId = (typeof CAREERS)[number]["id"];

export function careerName(id: number) {
  return CAREERS.find((career) => career.id === id)?.name ?? "Carrera desconocida";
}
