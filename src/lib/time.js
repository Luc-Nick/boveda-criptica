export const ARGENTINA_TIMEZONE = "America/Argentina/Buenos_Aires";

/**
 * Convierte un timestamp ISO con offset (-03:00) a milisegundos UTC exactos.
 * Independiente de la zona horaria del servidor o del navegador.
 */
export function getUnlockTimestampMs(unlockAtIso) {
  const ms = Date.parse(unlockAtIso);
  if (Number.isNaN(ms)) {
    throw new Error(`Timestamp unlock_at inválido: ${unlockAtIso}`);
  }
  return ms;
}

/**
 * Verifica usando el reloj del servidor si ya se alcanzó la fecha/hora de desbloqueo.
 */
export function isSealTimeReached(unlockAtIso, serverNowMs = Date.now()) {
  return serverNowMs >= getUnlockTimestampMs(unlockAtIso);
}

/**
 * Formatea una fecha en hora oficial de Argentina (UTC-3).
 */
export function formatArgentinaDateTime(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("es-AR", {
    timeZone: ARGENTINA_TIMEZONE,
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/**
 * Indica si el servidor tiene habilitado el modo prueba/admin por entorno.
 */
export function isTestModeEnabledOnServer() {
  return process.env.ENABLE_TEST_MODE === "true";
}

/**
 * Determina si una petición concreta corre en modo prueba.
 * Nunca se activa si ENABLE_TEST_MODE !== "true".
 */
export function isTestModeRequest(testParam) {
  if (!isTestModeEnabledOnServer()) return false;
  if (process.env.FORCE_TEST_MODE === "true") return true;
  return testParam === "1" || testParam === "true";
}

/**
 * Obtiene la configuración secreta de la bóveda final (solo backend).
 */
export function getFinalVaultSecret() {
  const rawCombo = (process.env.VAULT_COMBINATION || "000").trim();
  const combination = rawCombo.padStart(3, "0").slice(0, 3);
  const message = (
    process.env.VAULT_MESSAGE ||
    "¡Feliz cumpleaños, mi amor! Superaste los 9 sellos de la bóveda. Usá esta combinación en el candado físico para descubrir tu sorpresa final."
  ).replace(/\\n/g, "\n");

  return {
    combination,
    message,
  };
}
