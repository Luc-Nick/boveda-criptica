import { buildVaultPayload } from "@/lib/vault-service";
import { isTestModeRequest } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const testParam = request.nextUrl.searchParams.get("test");
    const testMode = isTestModeRequest(testParam);
    const payload = await buildVaultPayload({ testMode });

    return Response.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("[GET /api/seals] Error:", error);
    return Response.json(
      {
        error: "DATABASE_UNAVAILABLE",
        message:
          "No se pudo conectar con la bóveda en la base de datos. Verificá que MySQL (XAMPP) esté iniciado y que ejecutaste `npm run seed`.",
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  }
}
