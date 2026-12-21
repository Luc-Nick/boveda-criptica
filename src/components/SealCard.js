"use client";

import { motion, useReducedMotion } from "framer-motion";
import { KeyRound, Lock, LockOpen } from "lucide-react";
import { SealGlyph } from "./SealGlyph";

function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

export function formatCountdown(remainingMs) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  }
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

export function SealCard({ seal, serverNowMs, onSelect, onLockedClick }) {
  const prefersReducedMotion = useReducedMotion();
  const isLocked = seal.status === "locked";
  const isAvailable = seal.status === "available";
  const isSolved = seal.status === "solved";

  const remainingMs = Math.max(0, seal.unlock_timestamp_ms - serverNowMs);
  const countdownText = formatCountdown(remainingMs);

  const stateStyle = isSolved
    ? "monolith-solved bg-emerald-950/35 text-emerald-100 hover:bg-emerald-950/50"
    : isAvailable
    ? "monolith-available animate-portal-pulse text-cyan-50 hover:brightness-110"
    : "monolith-locked bg-[#070d1a]/90 text-slate-400";

  const accessibleLabel = isSolved
    ? `Sello ${seal.id}, ${seal.date_label}, resuelto. Tocá para ver detalles.`
    : isAvailable
    ? `Sello ${seal.id}, ${seal.date_label}, disponible. Tocá para resolver el acertijo.`
    : `Sello ${seal.id}, ${seal.date_label}, bloqueado. Disponible en ${countdownText}.`;

  const handleClick = () => {
    if (isLocked) {
      onLockedClick(seal, countdownText);
      return;
    }
    onSelect(seal);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-disabled={isLocked ? "true" : undefined}
      aria-label={accessibleLabel}
      whileHover={
        prefersReducedMotion || isLocked ? undefined : { y: -3, scale: 1.02 }
      }
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`monolith-card group relative flex min-h-[124px] w-full flex-col items-center justify-between overflow-hidden rounded-2xl p-2.5 text-center transition-colors sm:min-h-[144px] sm:p-3.5 ${
        isLocked ? "cursor-not-allowed opacity-85" : "cursor-pointer"
      } ${stateStyle}`}
    >
      {/* Esquineros geométricos estilo monolito */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t border-l ${
          isSolved
            ? "border-emerald-400/70"
            : isAvailable
            ? "border-cyan-300/80"
            : "border-slate-600/50"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-1.5 bottom-1.5 h-2.5 w-2.5 border-r border-b ${
          isSolved
            ? "border-emerald-400/70"
            : isAvailable
            ? "border-cyan-300/80"
            : "border-slate-600/50"
        }`}
      />

      {/* Fila superior: número de sello + fecha */}
      <div className="flex w-full items-center justify-between gap-1 text-[10px] font-mono tracking-wider uppercase sm:text-[11px]">
        <span
          className={
            isSolved
              ? "text-emerald-300/90"
              : isAvailable
              ? "text-cyan-300"
              : "text-slate-500"
          }
        >
          #{seal.id}
        </span>
        <span
          className={`rounded-full px-1.5 py-0.5 font-medium ${
            isSolved
              ? "bg-emerald-500/15 text-emerald-200"
              : isAvailable
              ? "bg-cyan-400/15 text-cyan-200"
              : "bg-slate-800/80 text-slate-400"
          }`}
        >
          {seal.date_label}
        </span>
      </div>

      {/* Centro: glifo + ícono de estado */}
      <div className="relative my-1 flex items-center justify-center">
        <SealGlyph
          id={seal.id}
          className={`h-9 w-9 transition-transform duration-300 sm:h-11 sm:w-11 ${
            isSolved
              ? "text-emerald-300 drop-shadow-[0_0_10px_rgba(52,211,153,0.65)]"
              : isAvailable
              ? "text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.75)] group-hover:scale-105"
              : "text-slate-600"
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute -right-2 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border ${
            isSolved
              ? "border-emerald-300/70 bg-emerald-950 text-emerald-300"
              : isAvailable
              ? "border-cyan-300/80 bg-cyan-950 text-cyan-200"
              : "border-slate-700 bg-slate-900 text-slate-500"
          }`}
        >
          {isSolved ? (
            <LockOpen className="h-3 w-3" />
          ) : isAvailable ? (
            <KeyRound className="h-3 w-3" />
          ) : (
            <Lock className="h-3 w-3" />
          )}
        </span>
      </div>

      {/* Pie: estado o contador regresivo en vivo */}
      <div className="w-full">
        {isLocked ? (
          <div className="flex flex-col items-center">
            <span className="text-[9px] font-medium tracking-widest text-slate-500 uppercase">
              Bloqueado
            </span>
            <span className="mt-0.5 font-mono text-[10px] font-medium tracking-tight text-slate-300 tabular-nums sm:text-xs">
              {countdownText}
            </span>
          </div>
        ) : isAvailable ? (
          <span className="inline-flex items-center justify-center rounded-full bg-cyan-400/15 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-cyan-200 uppercase sm:text-[11px]">
            Disponible
          </span>
        ) : (
          <span className="inline-flex items-center justify-center rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-emerald-200 uppercase sm:text-[11px]">
            Abierto
          </span>
        )}
      </div>
    </motion.button>
  );
}
