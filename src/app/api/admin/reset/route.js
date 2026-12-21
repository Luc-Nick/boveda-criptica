import { resetAllSeals, solveSealsUpTo } from "@/lib/db";
import { isTestModeEnabledOnServer } from "@/lib/time";
import { buildVaultPayload } from "@/lib/vault-service";

export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!isTestModeEnabledOnServer()) {
    return Response.json(
      {
        ok: false,
        code: "TEST_MODE_DISABLED",
        message:
          "El modo prueba está desactivado en el servidor (ENABLE_TEST_MODE !== true).",
      },
      { status: 403 }
    );
  }

  try {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const action = body.action || "reset";

    if (action === "solve_eight") {
      await solveSealsUpTo(8);
    } else {
      await resetAllSeals();
    }

    const payload = await buildVaultPayload({ testMode: true });

    return Response.json(
      {
        ok: true,
        action,
        ...payload,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error) {
    console.error("[POST /api/admin/reset] Error:", error);
    return Response.json(
      {
        ok: false,
        code: "RESET_FAILED",
        message: "No se pudo reiniciar el progreso en la base de datos.",
      },
      { status: 500 }
    );
  }
}
