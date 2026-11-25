// Formatos en español de Colombia. Todas las fechas se muestran en la hora
// de Bogotá, sin importar la zona horaria del dispositivo o del servidor.

const TIME_ZONE = "America/Bogota";

const weekdayLong = new Intl.DateTimeFormat("es-CO", { weekday: "long", timeZone: TIME_ZONE });
const weekdayShort = new Intl.DateTimeFormat("es-CO", { weekday: "short", timeZone: TIME_ZONE });
const dayOfMonth = new Intl.DateTimeFormat("es-CO", { day: "numeric", timeZone: TIME_ZONE });
const monthShort = new Intl.DateTimeFormat("es-CO", { month: "short", timeZone: TIME_ZONE });
const time = new Intl.DateTimeFormat("es-CO", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: TIME_ZONE });
const isoDate = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: TIME_ZONE });
const pesos = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const clean = (text: string) => text.replace(/\./g, "").replace(/ /g, " ").trim();

/** "Jueves 26" */
export function formatDay(value: string | Date) {
  const date = new Date(value);
  return `${capitalize(weekdayLong.format(date))} ${dayOfMonth.format(date)}`;
}

/** "Vie 27" */
export function formatShortDay(value: string | Date) {
  const date = new Date(value);
  return `${capitalize(clean(weekdayShort.format(date)))} ${dayOfMonth.format(date)}`;
}

/** "26 nov" */
export function formatDayMonth(value: string | Date) {
  const date = new Date(value);
  return `${dayOfMonth.format(date)} ${clean(monthShort.format(date))}`;
}

/** "3:00 p. m." */
export function formatTime(value: string | Date) {
  return time.format(new Date(value)).replace(/ | /g, " ");
}

/** "Jueves 26 · 3:00 p. m." */
export function formatDayTime(value: string | Date) {
  return `${formatDay(value)} · ${formatTime(value)}`;
}

/** "Vie 27 · 10:00 a. m." */
export function formatShortDayTime(value: string | Date) {
  return `${formatShortDay(value)} · ${formatTime(value)}`;
}

/** "2026-11-26" en hora de Bogotá (para inputs de fecha). */
export function toBogotaDateInput(value: string | Date) {
  return isoDate.format(new Date(value));
}

/** Combina fecha y hora de los inputs (hora de Bogotá) en un instante ISO. */
export function fromBogotaInputs(date: string, hhmm: string) {
  return new Date(`${date}T${hhmm}:00-05:00`).toISOString();
}

/** "$20.000" */
export function formatCOP(value: number) {
  return `$${pesos.format(value)}`;
}

/** 60 → "1 h", 90 → "1,5 h", 120 → "2 h" */
export function durationLabel(minutes: number) {
  const hours = minutes / 60;
  return `${String(hours).replace(".", ",")} h`;
}

/** 60 → "1 hora", 90 → "1,5 horas" */
export function durationLong(minutes: number) {
  const hours = minutes / 60;
  return `${String(hours).replace(".", ",")} ${hours === 1 ? "hora" : "horas"}`;
}

/** 1 → "Individual", 4 → "4 personas" */
export function peopleLabel(count: number) {
  return count <= 1 ? "Individual" : `${count} personas`;
}

/** "Andrés Martínez" → "Andrés M." */
export function shortName(fullName: string) {
  const [first, second] = fullName.trim().split(/\s+/);
  return second ? `${first} ${second[0]}.` : first;
}

/** "Andrés Martínez" → "Andrés" */
export function firstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

/** ¿La fecha ya pasó? */
export function isPast(value: string | Date) {
  return new Date(value).getTime() < Date.now();
}
