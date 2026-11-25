/**
 * Costo de una tutoría: tarifa por hora × duración, dividido en partes
 * iguales entre las personas (organizador, invitados que aceptaron y
 * pendientes; los que rechazan no cuentan). Se redondea hacia arriba al peso.
 */
export function sessionCost(hourlyRate: number, durationMinutes: number, people: number) {
  const total = Math.round((hourlyRate * durationMinutes) / 60);
  const perPerson = Math.ceil(total / Math.max(1, people));
  return { total, perPerson };
}
