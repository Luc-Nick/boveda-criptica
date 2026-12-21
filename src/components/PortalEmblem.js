"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Emblema circular estilo Portal de No Man's Sky con 9 nodos luminosos
 * sincronizados en tiempo real con el estado de los 9 sellos.
 */
export function PortalEmblem({ seals = [], allSolved = false }) {
  const prefersReducedMotion = useReducedMotion();
  const radius = 44;
  const center = 56;

  return (
    <div
      className="relative mx-auto flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32"
      aria-hidden="true"
    >
      {/* Halo energético */}
      <motion.div
        className={`absolute inset-2 rounded-full blur-2xl transition-colors duration-700 ${
          allSolved ? "bg-emerald-400/35" : "bg-cyan-400/20"
        }`}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scale: allSolved ? [1, 1.16, 1] : [0.95, 1.05, 0.95],
                opacity: allSolved ? [0.65, 0.95, 0.65] : [0.35, 0.6, 0.35],
              }
        }
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      />

      <svg viewBox="0 0 112 112" className="relative h-full w-full">
        {/* Anillo exterior del portal */}
        <circle
          cx={center}
          cy={center}
          r={49}
          fill="none"
          stroke={allSolved ? "rgba(52,211,153,0.45)" : "rgba(34,211,238,0.28)"}
          strokeWidth="1.2"
          strokeDasharray="6 4"
        />

        {/* Anillo interior giratorio */}
        <motion.g
          style={{ transformOrigin: `${center}px ${center}px` }}
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
        >
          <circle
            cx={center}
            cy={center}
            r={34}
            fill="none"
            stroke={
              allSolved ? "rgba(52,211,153,0.55)" : "rgba(56,189,248,0.22)"
            }
            strokeWidth="1"
            strokeDasharray="10 6"
          />
        </motion.g>

        {/* Núcleo central del portal */}
        <circle
          cx={center}
          cy={center}
          r={22}
          fill={allSolved ? "rgba(16,185,129,0.2)" : "rgba(8,18,38,0.85)"}
          stroke={allSolved ? "#34d399" : "rgba(34,211,238,0.45)"}
          strokeWidth="1.5"
        />

        {/* Rombo central estilo Atlas / Monolito */}
        <polygon
          points="56,39 69,56 56,73 43,56"
          fill={allSolved ? "rgba(52,211,153,0.32)" : "rgba(34,211,238,0.12)"}
          stroke={allSolved ? "#6ee7b7" : "#22d3ee"}
          strokeWidth="1.4"
        />
        <circle
          cx={center}
          cy={center}
          r={3.5}
          fill={allSolved ? "#a7f3d0" : "#67e8f9"}
        />

        {/* 9 nodos correspondientes a los 9 sellos */}
        {Array.from({ length: 9 }).map((_, index) => {
          const seal = seals[index];
          const angle = ((index * 360) / 9 - 90) * (Math.PI / 180);
          const x = center + radius * Math.cos(angle);
          const y = center + radius * Math.sin(angle);

          let fill = "#1e293b";
          let stroke = "#475569";
          if (seal?.status === "solved") {
            fill = "#34d399";
            stroke = "#a7f3d0";
          } else if (seal?.status === "available") {
            fill = "#22d3ee";
            stroke = "#a5f3fc";
          }

          return (
            <g key={index}>
              <circle
                cx={x}
                cy={y}
                r={seal?.status === "solved" ? 4.4 : 3.7}
                fill={fill}
                stroke={stroke}
                strokeWidth="1.3"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
