/**
 * Seed inicial de los 9 sellos (25 Dic 2026 -> 2 Ene 2027, 00:00 hs Argentina UTC-3).
 *
 * EDITABLE: Podés modificar libremente el orden, títulos, acertijos (riddle),
 * respuestas (answer, soporta variantes separadas por "|") y pistas (hint).
 * Después corré `npm run seed` para actualizar la base de datos.
 */
export const INITIAL_SEALS = [
  {
    id: 1,
    date_label: "25 Dic",
    unlock_at: "2026-12-25T00:00:00-03:00",
    gift_name: "Diamond painting",
    title: "Sello #1 · Navidad",
    riddle:
      "[PLACEHOLDER] Miles de destellos diminutos aguardan en silencio; uno a uno forman una imagen cuando la paciencia guía tu mano. ¿Qué joya da nombre a este primer portal?",
    answer: "diamante|diamond painting",
    hint: "Brilla como una piedra preciosa y se arma pieza por pieza sobre un lienzo adhesivo. (Respuesta placeholder: 'diamante')",
  },
  {
    id: 2,
    date_label: "26 Dic",
    unlock_at: "2026-12-26T00:00:00-03:00",
    gift_name: "Libro de Murdoku",
    title: "Sello #2 · Lógica Oculta",
    riddle:
      "[PLACEHOLDER] En mi cuadrícula no solo faltan piezas: también falta descubrir quién cometió el crimen. Un cruce entre deducción detectivesca y sudoku en papel. ¿Cómo me llamo?",
    answer: "murdoku|libro de murdoku",
    hint: "Combina 'Murder' + 'Sudoku'. (Respuesta placeholder: 'murdoku')",
  },
  {
    id: 3,
    date_label: "27 Dic",
    unlock_at: "2026-12-27T00:00:00-03:00",
    gift_name: "Juego de cartas",
    title: "Sello #3 · El Azar del Portal",
    riddle:
      "[PLACEHOLDER] Se mezclan antes de empezar, se reparten en secreto y cambian el destino de cada ronda sobre la mesa. ¿Qué mazo desbloquea este sello?",
    answer: "cartas|juego de cartas",
    hint: "Se barajan y se sostienen en la mano durante una partida. (Respuesta placeholder: 'cartas')",
  },
  {
    id: 4,
    date_label: "28 Dic",
    unlock_at: "2026-12-28T00:00:00-03:00",
    gift_name: "Bombones",
    title: "Sello #4 · Materia Dulce",
    riddle:
      "[PLACEHOLDER] Pequeños cofres de cacao que se derriten al primer instante y guardan un corazón dulce. ¿Qué delicia abre esta cerradura?",
    answer: "bombones|bombon",
    hint: "Son de chocolate, vienen en caja y cuesta comer solo uno. (Respuesta placeholder: 'bombones')",
  },
  {
    id: 5,
    date_label: "29 Dic",
    unlock_at: "2026-12-29T00:00:00-03:00",
    gift_name: "Anotador de bolsillo",
    title: "Sello #5 · Bitácora Portátil",
    riddle:
      "[PLACEHOLDER] Cabe donde guardás tus llaves, sus hojas en blanco capturan ideas fugaces antes de que se pierdan en el espacio. ¿Qué objeto es?",
    answer: "anotador|anotador de bolsillo|libreta",
    hint: "Sirve para escribir notas rápidas en cualquier lugar y entra en el bolsillo. (Respuesta placeholder: 'anotador')",
  },
  {
    id: 6,
    date_label: "30 Dic",
    unlock_at: "2026-12-30T00:00:00-03:00",
    gift_name: "Pines en pareja",
    title: "Sello #6 · Vínculo Gemelo",
    riddle:
      "[PLACEHOLDER] Somos dos insignias diminutas hechas para viajar juntas en mochilas o camperas, recordando siempre quién es la otra mitad. ¿Qué somos?",
    answer: "pines|pines en pareja|pin",
    hint: "Se prenden con un pequeño broche metálico en la ropa o mochila. (Respuesta placeholder: 'pines')",
  },
  {
    id: 7,
    date_label: "31 Dic",
    unlock_at: "2026-12-31T00:00:00-03:00",
    gift_name: "Vela aromática",
    title: "Sello #7 · Llama de Fin de Año",
    riddle:
      "[PLACEHOLDER] Mi cuerpo se consume despacio mientras ilumino la noche y lleno la habitación de perfume al despedir el año. ¿Qué soy?",
    answer: "vela|vela aromatica",
    hint: "Necesita un fósforo o encendedor para liberar su luz y su aroma. (Respuesta placeholder: 'vela')",
  },
  {
    id: 8,
    date_label: "1 Ene",
    unlock_at: "2027-01-01T00:00:00-03:00",
    gift_name: "Minilicores",
    title: "Sello #8 · Elixir de Año Nuevo",
    riddle:
      "[PLACEHOLDER] En frascos diminutos guardo un brindis concentrado para celebrar el comienzo de un nuevo ciclo. ¿Qué nombre lleva esta poción?",
    answer: "minilicores|licores|licor",
    hint: "Son botellitas pequeñas de bebidas dulces o espirituosas para brindar. (Respuesta placeholder: 'minilicores')",
  },
  {
    id: 9,
    date_label: "2 Ene",
    unlock_at: "2027-01-02T00:00:00-03:00",
    gift_name: "Consigna final · Bóveda Maestra",
    title: "Sello #9 · Cumpleaños (Acertijo Maestro)",
    riddle:
      "[PLACEHOLDER - CONSIGNA FINAL] Tres crípticos convergen en la última cerradura del portal:\n\n1) El día en que comienza tu nueva vuelta al sol.\n2) Ocho sellos ya respondieron al llamado.\n3) Escribí la palabra clave que celebra hoy tu existencia para activar el portal definitivo.",
    answer: "cumpleanos|feliz cumpleanos",
    hint: "Es la celebración especial del 2 de enero que dio origen a toda esta bóveda. (Respuesta placeholder: 'cumpleanos')",
  },
];
