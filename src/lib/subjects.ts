/** Minúsculas, sin tildes y sin espacios repetidos (igual que normalize_text en la base). */
export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** "Posible coincidencia": iguales, o una contiene a la otra (igual que subjects_match). */
export function subjectsMatch(a: string, b: string) {
  const x = normalizeText(a);
  const y = normalizeText(b);
  return x === y || (x.length >= 4 && y.length >= 4 && (x.includes(y) || y.includes(x)));
}
