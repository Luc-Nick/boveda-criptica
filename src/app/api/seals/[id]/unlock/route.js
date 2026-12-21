import { getSealById, markSealSolved } from "@/lib/db";
import { answersMatch } from "@/lib/normalize";
import { isSealTimeReached, isTestModeRequest } from "@/lib/time";
import { buildVaultPayload } from "@/lib/vault-service";

export const dynamic = "force-dynamic";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId < 1 || numericId > 9) {
      return Response.json(
        { ok: false, code: "INVALID_SEAL_ID", message: "Sello inválido." },
        { status: 400 }
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { ok: false, code: "INVALID_BODY", message: "Cuerpo JSON inválido." },
        { status: 400 }
      );
    }

    const queryTest = request.nextUrl.searchParams.get("test");
    const testParam =
      queryTest ?? (body.test === true || body.test === "1" ? "1" : null);
    const testMode = isTestModeRequest(testParam);

    const seal = await getSealById(numericId);
    if (!seal) {
      return Response.json(
        { ok: false, code: "SEAL_NOT_FOUND", message: "No se encontró el sello." },
        { status: 404 }
      );
    }

    const serverNowMs = Date.now();
    if (!testMode && !isSealTimeReached(seal.unlock_at, serverNowMs)) {
      return Response.json(
        {
          ok: false,
          code: "SEAL_LOCKED",
          message:
            "Este sello todavía permanece cerrado hasta su fecha de activación (hora oficial de Argentina).",
        },
        { status: 403 }
      );
    }

    if (seal.is_solved) {
      const payload = await buildVaultPayload({ testMode });
      return Response.json(
        {
          ok: true,
          alreadySolved: true,
          unlockedSealId: numericId,
          ...payload,
        },
        {
          status: 200,
          headers: { "Cache-Control": "no-store, max-age=0" },
        }
      );
    }

    const submittedAnswer = typeof body.answer === "string" ? body.answer : "";
    if (!submittedAnswer.trim()) {
      return Response.json(
        {
          ok: false,
          code: "EMPTY_ANSWER",
          message: "Ingresá una palabra clave antes de intentar destrabar el sello.",
        },
        { status: 400 }
      );
    }

    if (!answersMatch(submittedAnswer, seal.answer)) {
      return Response.json(
        {
          ok: false,
          code: "WRONG_ANSWER",
          message: "Secuencia rechazada. El sello no reconoce esa respuesta.",
        },
        { status: 400 }
      );
    }

    await markSealSolved(numericId);
    const payload = await buildVaultPayload({ testMode });

    return Response.json(
      {
        ok: true,
        alreadySolved: false,
        unlockedSealId: numericId,
        justCompletedVault: payload.allSolved,
        ...payload,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error) {
    console.error("[POST /api/seals/[id]/unlock] Error:", error);
    return Response.json(
      {
        ok: false,
        code: "SERVER_ERROR",
        message: "Error interno al verificar el sello.",
      },
      { status: 500 }
    );
  }
}
