/**
 * Seed inicial de los 9 sellos (25 Dic 2026 -> 2 Ene 2027, 00:00 hs Argentina UTC-3).
 *
 * EDITABLE: Podés modificar libremente el orden, títulos, acertijos crípticos (riddle),
 * respuestas (answer, soporta variantes separadas por "|") y explicaciones (explanation).
 * Después corré `npm run seed` para actualizar la base de datos.
 */
export const INITIAL_SEALS = [
  {
    id: 1,
    date_label: "25 Dic",
    unlock_at: "2026-12-25T00:00:00-03:00",
    title: "Sello #1 · Navidad",
    riddle: "El engaño de un turco perdido (5)",
    answer: "TRUCO",
    explanation:
      "Definición directa: 'El engaño'. Anagrama: 'turco' perdido (reordenado) forma TRUCO.",
  },
  {
    id: 2,
    date_label: "26 Dic",
    unlock_at: "2026-12-26T00:00:00-03:00",
    title: "Sello #2 · 26 Dic",
    riddle:
      "El acompañante fiel se esconde en las damas con talla grande (7)",
    answer: "MASCOTA",
    explanation:
      "Definición directa: 'El acompañante fiel'. Palabra oculta: escondida de corrido en daMAS COn TAlla.",
  },
  {
    id: 3,
    date_label: "27 Dic",
    unlock_at: "2026-12-27T00:00:00-03:00",
    title: "Sello #3 · 27 Dic",
    riddle:
      "Recipiente que choca una embarcación sin fin con una muchacha (7)",
    answer: "BOTELLA",
    explanation:
      "Definición directa: 'Recipiente'. Charada: una embarcación sin su letra final (BOTE → BOT) sumada a una muchacha/pronombre femenino (ELLA) forma BOTELLA.",
  },
  {
    id: 4,
    date_label: "28 Dic",
    unlock_at: "2026-12-28T00:00:00-03:00",
    title: "Sello #4 · 28 Dic",
    riddle: "Una cremona deshecha amasada por una pasión entre dos (7)",
    answer: "ROMANCE",
    explanation:
      "Definición directa: 'una pasión entre dos'. Anagrama: las letras de 'cremona' deshecha (reordenadas) forman ROMANCE.",
  },
  {
    id: 5,
    date_label: "29 Dic",
    unlock_at: "2026-12-29T00:00:00-03:00",
    title: "Sello #5 · 29 Dic",
    riddle:
      "Vuelve escondida en una mega fiesta la princesa de la roca brillante (4)",
    answer: "GEMA",
    explanation:
      "Definición directa: 'la princesa de la roca brillante'. Palabra oculta al revés: 'vuelve' indica leer de atrás para adelante las letras escondidas en unA MEGa → GEMA.",
  },
  {
    id: 6,
    date_label: "30 Dic",
    unlock_at: "2026-12-30T00:00:00-03:00",
    title: "Sello #6 · 30 Dic",
    riddle:
      "Para eliminar la arena, el muchacho aprovechó el ardor de un bastón (8)",
    answer: "ANTORCHA",
    explanation:
      "Doble definición: \"Para eliminar la arena\" es una referencia a las antorchas en Minecraft y 'el ardor de un bastón'. Juego de palabras: la referencia al fuego/bastón encendido apunta a ANTORCHA.",
  },
  {
    id: 7,
    date_label: "31 Dic",
    unlock_at: "2026-12-31T00:00:00-03:00",
    title: "Sello #7 · Año Nuevo",
    riddle:
      "Tapar la verdad tras revolver el cuarto con la tapa del libro (7)",
    answer: "OCULTAR",
    explanation:
      "Definición directa: 'Tapar la verdad'. Anagrama: 'el cuarto' (C-U-A-R-T-O) junto con 'la tapa' o inicial de 'libro' (L), todo revuelto, forma OCULTAR.",
  },
  {
    id: 8,
    date_label: "1 Ene",
    unlock_at: "2027-01-01T00:00:00-03:00",
    title: "Sello #8 · ¡Feliz Año Nuevo!",
    riddle: "En el colibrí oscuro habita una familia de hojas (5)",
    answer: "LIBRO",
    explanation:
      "Definición directa: 'una familia de hojas'. Palabra oculta: habita de corrido en coLIBRí Oscuro (ignorando la tilde).",
  },
  {
    id: 9,
    date_label: "2 Ene",
    unlock_at: "2027-01-02T00:00:00-03:00",
    title: "Sello #9 · ¡Cumpleaños!",
    riddle:
      "En el inicio de un juicio, se arrancó la guerra con una infusión para divertirse. (7)",
    answer: "JUGUETE",
    explanation:
      "Definición directa: 'para divertirse'. Charada: inicio de 'juicio' (JU) + arranque de 'guerra' (GUE) + una infusión (TE) = JUGUETE.",
  },
];
