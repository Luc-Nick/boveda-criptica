import { getAllSeals } from "./db.js";
import {
  ARGENTINA_TIMEZONE,
  formatArgentinaDateTime,
  getFinalVaultSecret,
  getUnlockTimestampMs,
  isSealTimeReached,
  isTestModeEnabledOnServer,
} from "./time.js";

/**
 * Serializa un sello para el frontend aplicando las reglas de seguridad:
 * - Para sellos futuros (`locked`), oculta `riddle`, `explanation` y `solved_answer`.
 * - Para sellos disponibles sin resolver (`available`), oculta `explanation` y `solved_answer`.
 * - Para sellos resueltos (`solved`), expone también `explanation`, `solved_answer` y fecha de apertura.
 */
export function serializeSealForClient(seal, { serverNowMs, testMode }) {
  const unlockTimestampMs = getUnlockTimestampMs(seal.unlock_at);
  const timeReached = isSealTimeReached(seal.unlock_at, serverNowMs);

  let status = "locked";
  if (seal.is_solved) {
    status = "solved";
  } else if (timeReached || testMode) {
    status = "available";
  }

  const canViewChallenge = status === "available" || status === "solved";
  const solvedAnswer =
    status === "solved"
      ? String(seal.answer || "")
          .split("|")[0]
          .trim()
          .toUpperCase() || null
      : null;

  return {
    id: seal.id,
    date_label: seal.date_label,
    unlock_at: seal.unlock_at,
    unlock_timestamp_ms: unlockTimestampMs,
    title: seal.title,
    status,
    is_solved: seal.is_solved,
    solved_at: seal.solved_at,
    solved_at_label: seal.solved_at
      ? formatArgentinaDateTime(seal.solved_at)
      : null,
    riddle: canViewChallenge ? seal.riddle : null,
    solved_answer: solvedAnswer,
    explanation: status === "solved" ? seal.explanation : null,
  };
}

/**
 * Construye el estado completo de la bóveda para el cliente.
 * La combinación final y el mensaje secreto SOLO se incluyen cuando los 9 sellos
 * están resueltos en la base de datos.
 */
export async function buildVaultPayload({ testMode = false } = {}) {
  const rawSeals = await getAllSeals();
  const serverNowMs = Date.now();

  const seals = rawSeals.map((seal) =>
    serializeSealForClient(seal, { serverNowMs, testMode })
  );

  const solvedCount = seals.filter((s) => s.is_solved).length;
  const totalCount = seals.length;
  const allSolved = totalCount === 9 && solvedCount === 9;

  return {
    serverNowMs,
    serverNowIso: new Date(serverNowMs).toISOString(),
    timezone: ARGENTINA_TIMEZONE,
    testMode,
    testModeAllowed: isTestModeEnabledOnServer(),
    solvedCount,
    totalCount,
    allSolved,
    seals,
    vault: allSolved ? getFinalVaultSecret() : null,
  };
}
