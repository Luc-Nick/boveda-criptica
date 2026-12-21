import { buildVaultPayload } from "@/lib/vault-service";
import { isTestModeRequest } from "@/lib/time";
import { VaultClient } from "@/components/VaultClient";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }) {
  const params = await searchParams;
  const rawTest = Array.isArray(params?.test) ? params.test[0] : params?.test;
  const testMode = isTestModeRequest(rawTest);

  let initialData = null;
  let initialError = null;

  try {
    initialData = await buildVaultPayload({ testMode });
  } catch (error) {
    console.error("[HomePage] Error cargando bóveda:", error);
    initialError =
      "No se pudo conectar con la base de datos. Verificá que MySQL (XAMPP) esté iniciado, que exista el archivo .env y que hayas ejecutado `npm run seed`.";
  }

  return (
    <VaultClient
      initialData={initialData}
      initialError={initialError}
      initialTestQuery={rawTest || ""}
    />
  );
}
