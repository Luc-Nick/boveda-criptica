"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy, LockOpen, Sparkles } from "lucide-react";

export function FinalVaultPanel({ vault }) {
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  if (!vault) return null;

  const digits = String(vault.combination || "000")
    .padStart(3, "0")
    .slice(0, 3)
    .split("");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(digits.join(""));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard opcional si no hay HTTPS local
    }
  };

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      aria-labelledby="final-vault-heading"
      className="monolith-card relative overflow-hidden rounded-3xl border border-emerald-400/60 p-5 shadow-[0_0_50px_rgba(16,185,129,0.26)] sm:p-7"
    >
      {/* Aura superior */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full bg-emerald-400/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-emerald-300 to-cyan-400"
      />

      <div className="relative text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.2em] text-emerald-200 uppercase">
          <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bóveda Final Desbloqueada</span>
        </div>

        <h2
          id="final-vault-heading"
          className="font-display mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
        >
          El Portal de los 9 Sellos se ha Abierto
        </h2>

        <p className="mt-1.5 text-sm text-emerald-200/85">
          Combinación del candado físico revelada
        </p>

        {/* Combinación de 3 dígitos */}
        <div
          className="mt-5 flex items-center justify-center gap-3 sm:gap-4"
          aria-label={`Combinación del candado: ${digits.join(" ")}`}
        >
          {digits.map((digit, idx) => (
            <motion.div
              key={idx}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, rotateX: -65, y: 12 }
              }
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              transition={{ delay: 0.15 * idx, duration: 0.45 }}
              className="flex h-20 w-16 flex-col items-center justify-center rounded-2xl border border-emerald-300/60 bg-slate-950/90 shadow-[0_0_24px_rgba(52,211,153,0.3),inset_0_0_16px_rgba(34,211,238,0.12)] sm:h-24 sm:w-20"
            >
              <span className="font-mono text-4xl font-bold tracking-wider text-emerald-300 drop-shadow-[0_0_12px_rgba(52,211,153,0.7)] sm:text-5xl">
                {digit}
              </span>
            </motion.div>
          ))}
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs text-emerald-200 transition hover:bg-emerald-500/20"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Combinación copiada</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copiar código</span>
              </>
            )}
          </button>
        </div>

        {/* Mensaje personal de cumpleaños */}
        <div className="mt-6 rounded-2xl border border-cyan-300/25 bg-slate-950/75 p-4 text-left sm:p-5">
          <div className="mb-2 flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-cyan-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mensaje de Cumpleaños</span>
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-100 sm:text-base">
            {vault.message}
          </p>
        </div>
      </div>
    </motion.section>
  );
}
