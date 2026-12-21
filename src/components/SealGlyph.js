"use client";

/**
 * 9 glifos geométricos únicos inspirados en los portales de No Man's Sky.
 * Decorativos (aria-hidden="true"): el texto del botón brinda la semántica accesible.
 */
export function SealGlyph({ id, className = "w-8 h-8" }) {
  const strokeProps = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.6",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  switch (id) {
    case 1:
      // Prisma / Diamante estelar
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <polygon points="18,3 31,18 18,33 5,18" {...strokeProps} />
          <polygon points="18,9 25,18 18,27 11,18" {...strokeProps} />
          <line x1="18" y1="3" x2="18" y2="9" {...strokeProps} />
          <line x1="18" y1="27" x2="18" y2="33" {...strokeProps} />
        </svg>
      );
    case 2:
      // Matriz lógica / Ojo deductivo
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <rect x="6" y="6" width="24" height="24" rx="2" {...strokeProps} />
          <line x1="14" y1="6" x2="14" y2="30" {...strokeProps} />
          <line x1="22" y1="6" x2="22" y2="30" {...strokeProps} />
          <line x1="6" y1="14" x2="30" y2="14" {...strokeProps} />
          <line x1="6" y1="22" x2="30" y2="22" {...strokeProps} />
          <circle cx="18" cy="18" r="2.2" fill="currentColor" />
        </svg>
      );
    case 3:
      // Arcos del azar / Cartas astrales
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <rect x="8" y="5" width="14" height="20" rx="2" {...strokeProps} />
          <rect x="14" y="11" width="14" height="20" rx="2" {...strokeProps} />
          <polygon points="21,17 24,21 21,25 18,21" {...strokeProps} />
        </svg>
      );
    case 4:
      // Núcleo hexagonal
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <polygon
            points="18,4 30,11 30,25 18,32 6,25 6,11"
            {...strokeProps}
          />
          <polygon
            points="18,10 25,14 25,22 18,26 11,22 11,14"
            {...strokeProps}
          />
          <circle cx="18" cy="18" r="2" fill="currentColor" />
        </svg>
      );
    case 5:
      // Bitácora / Códice estelar
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M9 5h16a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H9V5Z" {...strokeProps} />
          <line x1="13" y1="5" x2="13" y2="31" {...strokeProps} />
          <line x1="17" y1="12" x2="23" y2="12" {...strokeProps} />
          <line x1="17" y1="17" x2="23" y2="17" {...strokeProps} />
          <line x1="17" y1="22" x2="21" y2="22" {...strokeProps} />
        </svg>
      );
    case 6:
      // Órbitas gemelas / Vínculo
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="13.5" cy="18" r="8" {...strokeProps} />
          <circle cx="22.5" cy="18" r="8" {...strokeProps} />
          <circle cx="18" cy="18" r="2" fill="currentColor" />
        </svg>
      );
    case 7:
      // Llama celestial
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path
            d="M18 4c4.5 6 8 10.5 8 16a8 8 0 0 1-16 0c0-5.5 3.5-10 8-16Z"
            {...strokeProps}
          />
          <path
            d="M18 14c2 2.8 3.5 4.8 3.5 7.2a3.5 3.5 0 0 1-7 0c0-2.4 1.5-4.4 3.5-7.2Z"
            {...strokeProps}
          />
          <line x1="11" y1="32" x2="25" y2="32" {...strokeProps} />
        </svg>
      );
    case 8:
      // Cáliz / Elixir de ciclo
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M11 6h14l-2 11a5 5 0 0 1-10 0L11 6Z" {...strokeProps} />
          <line x1="18" y1="22" x2="18" y2="30" {...strokeProps} />
          <line x1="12" y1="30" x2="24" y2="30" {...strokeProps} />
          <line x1="13" y1="11" x2="23" y2="11" {...strokeProps} />
        </svg>
      );
    case 9:
    default:
      // Portal Maestro / Ápice de 9 puntas
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="13" {...strokeProps} />
          <polygon points="18,6 28,24 8,24" {...strokeProps} />
          <polygon points="18,30 28,12 8,12" {...strokeProps} />
          <circle cx="18" cy="18" r="3" fill="currentColor" />
        </svg>
      );
  }
}
