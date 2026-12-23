"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Clock,
  FlaskConical,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import { PortalEmblem } from "./PortalEmblem";
import { SealCard } from "./SealCard";
import { SealModal } from "./SealModal";
import { FinalVaultPanel } from "./FinalVaultPanel";

export function VaultClient({ initialData, initialError, initialTestQuery }) {
  const prefersReducedMotion = useReducedMotion();
  const [data, setData] = useState(initialData);
  const [error, setError] = useState(initialError);
  const [selectedSealId, setSelectedSealId] = useState(null);
  const [statusNotice, setStatusNotice] = useState("");
  const [busyAction, setBusyAction] = useState(false);

  // Offset respecto al reloj del servidor para que el contador sea 100% confiable
  const [clockOffsetMs, setClockOffsetMs] = useState(() =>
    initialData ? initialData.serverNowMs - Date.now() : 0
  );
  const [syncedNowMs, setSyncedNowMs] = useState(() =>
    initialData ? initialData.serverNowMs : Date.now()
  );

  const vaultSectionRef = useRef(null);
  const refreshingRef = useRef(false);
  const pendingVaultScrollRef = useRef(false);

  const testQueryActive = initialTestQuery === "1" || initialTestQuery === "true";

  const fetchVaultState = useCallback(async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    try {
      const endpoint = testQueryActive ? "/api/seals?test=1" : "/api/seals";
      const res = await fetch(endpoint, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || "Error al sincronizar la bóveda.");
        return;
      }
      setData(json);
      setError(null);
      setClockOffsetMs(json.serverNowMs - Date.now());
      setSyncedNowMs(json.serverNowMs);
    } catch {
      setError("No se pudo conectar con el servidor de la bóveda.");
    } finally {
      refreshingRef.current = false;
    }
  }, [testQueryActive]);

  // Tick de 1 segundo para contadores regresivos sincronizados al servidor
  useEffect(() => {
    if (!data) return;

    const timer = setInterval(() => {
      const nowServerMs = Date.now() + clockOffsetMs;
      setSyncedNowMs(nowServerMs);

      // Si algún sello bloqueado acaba de llegar a 00:00:00, re-consultamos al servidor
      const anyJustUnlocked = data.seals.some(
        (s) => s.status === "locked" && nowServerMs >= s.unlock_timestamp_ms
      );
      if (anyJustUnlocked) {
        fetchVaultState();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [data, clockOffsetMs, fetchVaultState]);

  // Al volver a la pestaña en el celular, re-sincronizamos con la DB
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchVaultState();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [fetchVaultState]);

  const handleUnlocked = useCallback((updatedPayload) => {
    setData(updatedPayload);
    setClockOffsetMs(updatedPayload.serverNowMs - Date.now());
    setSyncedNowMs(updatedPayload.serverNowMs);

    if (updatedPayload.justCompletedVault || updatedPayload.allSolved) {
      setStatusNotice(
        "¡Los 9 sellos han sido abiertos! La bóveda final reveló su combinación."
      );
      pendingVaultScrollRef.current = true;
    } else {
      setStatusNotice(
        `¡Sello #${updatedPayload.unlockedSealId} destrabado! Progreso guardado: ${updatedPayload.solvedCount} / ${updatedPayload.totalCount}.`
      );
    }
  }, []);

  const handleLockedClick = useCallback((seal, countdownText) => {
    setStatusNotice(
      `El Sello #${seal.id} (${seal.date_label}) se habilitará a las 00:00 hs de Argentina. Faltan ${countdownText}.`
    );
  }, []);

  const handleAdminAction = async (action) => {
    if (busyAction) return;
    if (
      action === "reset" &&
      !window.confirm("¿Reiniciar los 9 sellos a estado bloqueado/sin resolver en la DB?")
    ) {
      return;
    }

    setBusyAction(true);
    try {
      const res = await fetch("/api/admin/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setData(json);
        setClockOffsetMs(json.serverNowMs - Date.now());
        setSyncedNowMs(json.serverNowMs);
        setSelectedSealId(null);
        setStatusNotice(
          action === "solve_eight"
            ? "Modo prueba: 8 de 9 sellos resueltos. Probá destrabar el Sello #9 para ver la bóveda final."
            : "Modo prueba: progreso reiniciado en la base de datos (0 / 9)."
        );
      } else {
        setStatusNotice(json.message || "No se pudo ejecutar la acción de prueba.");
      }
    } catch {
      setStatusNotice("Error de conexión al ejecutar la acción de prueba.");
    } finally {
      setBusyAction(false);
    }
  };

  // Pantalla amigable si aún no está levantada la DB
  if (!data && error) {
    return (
      <div className="vault-grid-bg flex min-h-dvh items-center justify-center px-4 py-10">
        <main className="monolith-card w-full max-w-md rounded-3xl border border-amber-400/40 p-6 text-center">
          <AlertTriangle
            className="mx-auto h-10 w-10 text-amber-300"
            aria-hidden="true"
          />
          <h1 className="font-display mt-3 text-xl font-bold text-white">
            Bóveda sin conexión a la base de datos
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{error}</p>
          <button
            type="button"
            onClick={fetchVaultState}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Reintentar conexión</span>
          </button>
        </main>
      </div>
    );
  }

  const seals = data?.seals ?? [];
  const solvedCount = data?.solvedCount ?? 0;
  const totalCount = data?.totalCount ?? 9;
  const allSolved = Boolean(data?.allSolved);
  const availableCount = seals.filter((s) => s.status === "available").length;
  const selectedSeal = seals.find((s) => s.id === selectedSealId) || null;

  let dynamicSubtitle =
    "Un sello por día del 25 de diciembre al 2 de enero. El portal aguarda la primera fecha.";
  if (allSolved) {
    dynamicSubtitle =
      "Todos los glifos están alineados. La combinación secreta ha sido revelada.";
  } else if (availableCount > 0) {
    dynamicSubtitle =
      availableCount === 1
        ? "Hay 1 sello activo esperando tu palabra clave."
        : `Hay ${availableCount} sellos activos esperando tus respuestas.`;
  } else if (solvedCount > 0) {
    dynamicSubtitle =
      "Tu progreso está guardado. Regresá a las 00:00 hs (ARG) para el próximo sello.";
  }

  return (
    <div className="vault-grid-bg relative min-h-dvh overflow-x-clip">
      {/* Barra de Modo Prueba (solo visible si ENABLE_TEST_MODE=true y ?test=1) */}
      {data?.testMode && (
        <aside
          aria-label="Controles de modo prueba"
          className="border-b border-amber-400/35 bg-amber-950/60 px-3 py-2.5 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-lg flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-amber-200">
              <FlaskConical className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>MODO PRUEBA · Fechas liberadas</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={busyAction}
                onClick={() => handleAdminAction("solve_eight")}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-60"
              >
                <Zap className="h-3 w-3" aria-hidden="true" />
                <span>Simular 8/9</span>
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={() => handleAdminAction("reset")}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 font-mono text-[11px] text-rose-200 transition hover:bg-rose-500/25 disabled:opacity-60"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reiniciar DB</span>
              </button>
              <a
                href="/"
                className="inline-flex min-h-[32px] items-center rounded-lg border border-slate-600/70 bg-slate-900/70 px-2.5 py-1 font-mono text-[11px] text-slate-200 transition hover:border-slate-400"
              >
                Vista real
              </a>
            </div>
          </div>
        </aside>
      )}

      <div className="mx-auto flex w-full max-w-lg flex-col px-4 pt-6 pb-12 sm:pt-10">
        {/* Header del Portal */}
        <header className="text-center">
          <PortalEmblem seals={seals} allSolved={allSolved} />

          <p className="mt-3 font-mono text-[11px] tracking-[0.28em] text-cyan-300/80 uppercase">
            25 DIC 2026 — 02 ENE 2027
          </p>
          <h1 className="font-display mt-1.5 bg-gradient-to-b from-white via-cyan-100 to-cyan-300/90 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            La Bóveda de los 9 Sellos
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
            {dynamicSubtitle}
          </p>

          {/* Barra de progreso segmentada (9 sellos) */}
          <div className="monolith-card mt-5 rounded-2xl border border-cyan-400/20 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono tracking-wider text-slate-400 uppercase">
                Energía del portal
              </span>
              <span
                className={`font-mono font-semibold ${
                  allSolved ? "text-emerald-300" : "text-cyan-300"
                }`}
              >
                {solvedCount} / {totalCount} sellos abiertos
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Progreso de apertura de los 9 sellos"
              aria-valuemin={0}
              aria-valuemax={totalCount}
              aria-valuenow={solvedCount}
              className="mt-2.5 grid grid-cols-9 gap-1.5"
            >
              {Array.from({ length: 9 }).map((_, idx) => {
                const seal = seals[idx];
                const solved = seal?.is_solved;
                const available = seal?.status === "available";
                return (
                  <div
                    key={idx}
                    className={`h-2 rounded-full transition-all duration-500 ${
                      solved
                        ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.75)]"
                        : available
                        ? "bg-cyan-400/75 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                        : "bg-slate-800"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </header>

        {/* Contenido Principal */}
        <main className="mt-6 space-y-6">
          {/* Panel de Bóveda Final (solo renderiza cuando los 9 sellos están resueltos) */}
          {allSolved && data?.vault && (
            <div ref={vaultSectionRef}>
              <FinalVaultPanel vault={data.vault} />
            </div>
          )}

          {/* Aviso dinámico / Región live accesible */}
          <div aria-live="polite" aria-atomic="true" className="min-h-[1px]">
            {statusNotice && (
              <motion.div
                key={statusNotice}
                initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 rounded-2xl border border-cyan-400/30 bg-cyan-950/35 px-4 py-3 text-xs leading-relaxed text-cyan-100 sm:text-sm"
              >
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                  aria-hidden="true"
                />
                <span>{statusNotice}</span>
              </motion.div>
            )}
          </div>

          {/* Grilla 3x3 de Cerraduras */}
          <section aria-labelledby="seals-grid-heading">
            <h2 id="seals-grid-heading" className="sr-only">
              Panel de las 9 cerraduras diarias
            </h2>
            <ul
              role="list"
              className="grid grid-cols-3 gap-2.5 sm:gap-3.5"
            >
              {seals.map((seal) => (
                <li key={seal.id} className="min-w-0">
                  <SealCard
                    seal={seal}
                    serverNowMs={syncedNowMs}
                    onSelect={(item) => {
                      setStatusNotice("");
                      setSelectedSealId(item.id);
                    }}
                    onLockedClick={handleLockedClick}
                  />
                </li>
              ))}
            </ul>
          </section>
        </main>

        {/* Pie discreto con estado de sincronización */}
        <footer className="mt-8 flex flex-col items-center gap-1.5 text-center font-mono text-[11px] text-slate-500">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-950/60 px-3 py-1">
            <Clock className="h-3 w-3 text-cyan-400/70" aria-hidden="true" />
            <span>Hora oficial sincronizada · Argentina (UTC-3)</span>
          </div>
          <p className="text-[10px] text-slate-600">
            El progreso se guarda automáticamente en todos tus dispositivos.
          </p>
        </footer>
      </div>

      {/* Modal Nativo de Acertijo / Detalle de Sello */}
      <SealModal
        seal={selectedSeal}
        testMode={Boolean(data?.testMode)}
        allSolved={allSolved}
        onClose={() => {
          setSelectedSealId(null);
          if (pendingVaultScrollRef.current) {
            pendingVaultScrollRef.current = false;
            requestAnimationFrame(() => {
              vaultSectionRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            });
          }
        }}
        onUnlocked={handleUnlocked}
      />
    </div>
  );
}
