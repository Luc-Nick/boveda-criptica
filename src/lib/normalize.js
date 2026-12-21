/**
 * Normaliza respuestas de usuario y respuestas esperadas:
 * - Elimina espacios sobrantes al inicio y final
 * - Colapsa múltiples espacios internos a uno solo
 * - Convierte a minúsculas
 * - Elimina tildes / acentos / diéresis (NFD)
 */
export function normalizeAnswer(value) {
  if (typeof value !== "string") return "";

  return value
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Compara la entrada del usuario contra la respuesta esperada.
 * Soporta múltiples respuestas válidas separadas por "|" en la DB
 * (ej: "diamante|diamond painting").
 */
export function answersMatch(userInput, storedAnswer) {
  const normalizedInput = normalizeAnswer(userInput);
  if (!normalizedInput) return false;

  const candidates = String(storedAnswer || "")
    .split("|")
    .map((candidate) => normalizeAnswer(candidate))
    .filter(Boolean);

  return candidates.includes(normalizedInput);
}
