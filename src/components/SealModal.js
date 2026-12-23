"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  KeyRound,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import { SealGlyph } from "./SealGlyph";

export function SealModal({ seal, testMode, allSolved, onClose, onUnlocked }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const titleId = useId();
  const inputId = useId();
  const errorId = useId();

  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [shakeCount, setShakeCount] = useState(0);

  // Abrir/cerrar usando API nativa de <dialog> (showModal / close)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (seal) {
      setAnswer("");
      setErrorMessage("");
      setSubmitting(false);
      setShakeCount(0);

      if (!dialog.open) {
        dialog.showModal();
      }
      if (!seal.is_solved) {
        requestAnimationFrame(() => {
          inputRef.current?.focus();
        });
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [seal]);

  // Fallback de light-dismiss para navegadores sin closedby (ej. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    let cleanupFallback = null;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (event) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      const onPointerDown = (event) => {
        pressedOutside = isOutside(event);
      };
      const onPointerUp = (event) => {
        if (pressedOutside && isOutside(event)) {
          dialog.close();
        }
        pressedOutside = false;
      };

      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (cleanupFallback) cleanupFallback();
    };
  }, [onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!seal || seal.is_solved || submitting) return;

    const trimmed = answer.trim();
    if (!trimmed) {
      setErrorMessage("Escribí tu respuesta para activar el sello.");
      setShakeCount((c) => c + 1);
      inputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const url = testMode
        ? `/api/seals/${seal.id}/unlock?test=1`
        : `/api/seals/${seal.id}/unlock`;

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: trimmed, test: testMode }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErrorMessage(
          data.message || "La respuesta no coincide con este sello."
        );
        setShakeCount((c) => c + 1);
        setSubmitting(false);
        inputRef.current?.focus();
        return;
      }

      // Mantenemos el modal abierto para mostrar la explicación del críptico de inmediato
      setShakeCount(0);
      setSubmitting(false);
      onUnlocked(data);
    } catch {
      setErrorMessage(
        "No se pudo conectar con la bóveda. Revisá tu conexión e intentá de nuevo."
      );
      setShakeCount((c) => c + 1);
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={seal ? titleId : undefined}
      className="vault-dialog"
    >
      {seal && (
        <motion.div
          key={`${seal.id}-${seal.is_solved ? "solved" : shakeCount}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : !seal.is_solved && shakeCount > 0
              ? { opacity: 1, y: 0, scale: 1, x: [0, -8, 8, -5, 5, 0] }
              : { opacity: 1, y: 0, scale: 1, x: 0 }
          }
          transition={{ duration: !seal.is_solved && shakeCount > 0 ? 0.36 : 0.24 }}
          className={`monolith-card relative overflow-hidden rounded-3xl border p-5 sm:p-6 ${
            seal.is_solved
              ? "border-emerald-400/50 shadow-[0_0_40px_rgba(16,185,129,0.22)]"
              : "border-cyan-400/50 shadow-[0_0_40px_rgba(34,211,238,0.22)]"
          }`}
        >
          {/* Barra superior de energía */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-1 ${
              seal.is_solved
                ? "bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
                : "bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
            }`}
          />

          {/* Encabezado del modal */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                  seal.is_solved
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                    : "border-cyan-400/40 bg-cyan-500/15 text-cyan-300"
                }`}
              >
                <SealGlyph id={seal.id} className="h-7 w-7" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-widest uppercase">
                  <span
                    className={
                      seal.is_solved ? "text-emerald-300" : "text-cyan-300"
                    }
                  >
                    {seal.date_label}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-400">Cerradura {seal.id} / 9</span>
                </div>
                <h1
                  id={titleId}
                  className="font-display mt-0.5 text-lg font-semibold tracking-tight text-white sm:text-xl"
                >
                  {seal.title}
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Cerrar ventana del sello"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/70 text-slate-300 transition hover:border-cyan-400/50 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Consigna / Acertijo críptico */}
          <div className="mt-5 rounded-2xl border border-slate-700/60 bg-slate-950/70 p-4">
            <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300/80 uppercase">
              Transmisión del portal
            </p>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-100 sm:text-[15px]">
              {seal.riddle}
            </p>
          </div>

          {seal.is_solved ? (
            /* Vista de sello resuelto: palabra clave + explicación del críptico */
            <div className="mt-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4">
                <div className="flex items-start gap-3 min-w-0">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-emerald-200">
                      Sello destrabado con éxito
                    </p>
                    {seal.solved_at_label && (
                      <p className="mt-0.5 font-mono text-xs text-emerald-300/80">
                        Activado el {seal.solved_at_label} hs (ARG)
                      </p>
                    )}
                  </div>
                </div>

                {seal.solved_answer && (
                  <span className="shrink-0 rounded-lg border border-emerald-300/50 bg-emerald-950/80 px-2.5 py-1 font-mono text-xs font-bold tracking-widest text-emerald-200 uppercase">
                    {seal.solved_answer}
                  </span>
                )}
              </div>

              {seal.explanation && (
                <div className="rounded-2xl border border-cyan-400/30 bg-cyan-950/30 p-4">
                  <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Cómo funciona el críptico</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-100">
                    {seal.explanation}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className={`w-full min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  allSolved
                    ? "bg-gradient-to-r from-cyan-400 to-emerald-400 font-bold tracking-wide text-slate-950 uppercase shadow-[0_0_24px_rgba(52,211,153,0.35)] hover:brightness-110"
                    : "border border-emerald-400/40 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25"
                }`}
              >
                {allSolved ? "Ver la Bóveda Final" : "Volver al panel"}
              </button>
            </div>
          ) : (
            /* Formulario para destrabar sello disponible */
            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              <div>
                <label
                  htmlFor={inputId}
                  className="block text-xs font-medium tracking-wider text-slate-300 uppercase"
                >
                  Clave del sello
                </label>
                <p className="mt-0.5 text-xs text-slate-400">
                  No importa si usás mayúsculas o tildes.
                </p>
                <input
                  ref={inputRef}
                  id={inputId}
                  type="text"
                  value={answer}
                  onChange={(e) => {
                    setAnswer(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  aria-invalid={errorMessage ? "true" : undefined}
                  aria-describedby={errorMessage ? errorId : undefined}
                  placeholder="Escribí tu respuesta..."
                  className={`mt-2 w-full min-h-[48px] rounded-xl border bg-slate-950/90 px-4 py-3 text-base text-white placeholder:text-slate-500 transition ${
                    errorMessage
                      ? "border-rose-400/80 shadow-[0_0_16px_rgba(244,63,94,0.2)]"
                      : "border-cyan-400/35 focus:border-cyan-300"
                  }`}
                />
              </div>

              {errorMessage && (
                <div
                  id={errorId}
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200 sm:text-sm"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3 text-sm font-bold tracking-wide text-slate-950 uppercase shadow-[0_0_24px_rgba(34,211,238,0.35)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Verificando frecuencia...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>Destrabar</span>
                  </>
                )}
              </button>

              {/* Pista mística general del portal */}
              <div className="border-t border-slate-800/80 pt-3.5">
                <div className="flex items-start gap-2.5 rounded-xl border border-cyan-400/20 bg-slate-950/55 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
                  <Sparkles
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300/80"
                    aria-hidden="true"
                  />
                  <p>
                    <span className="font-mono text-[10px] tracking-widest text-cyan-300/90 uppercase">
                      Susurro del portal:{" "}
                    </span>
                    <span className="italic text-slate-200">
                      Las llaves se parecen al objeto que acompaña este día.
                    </span>
                  </p>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      )}
    </dialog>
  );
}
