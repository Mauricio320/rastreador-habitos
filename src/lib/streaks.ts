/**
 * Cálculo de racha a partir de un conjunto de días cumplidos.
 *
 * Puro y agnóstico de tabla: lo usan tanto Hábitos como Retos, cada uno
 * consultando su propia tabla y reduciendo el resultado a la misma forma
 * (contadores de día en UTC, ver la nota de fechaUTC en habits.server.ts).
 * Extraído aquí para no mantener dos copias de una lógica con casos límite
 * delicados (huso horario, "hoy" sin marcar todavía).
 */

export interface Racha {
  /** Días consecutivos cumplidos que llegan hasta hoy (o ayer, si hoy no está marcado). */
  actual: number
  /** La racha más larga en todo el historial. */
  maxima: number
}

const UN_DIA_MS = 24 * 60 * 60 * 1000

/** `diasCumplidosUTC` son contadores Date.UTC(anio, mes, dia), en cualquier orden. */
export function computeStreaks(diasCumplidosUTC: Array<number>): Racha {
  const dias = [...diasCumplidosUTC].sort((a, b) => a - b)
  const diasCumplidos = new Set(dias)

  // Máxima: el tramo más largo de días consecutivos en toda la lista ordenada.
  let maxima = 0
  let corriendo = 0
  let anterior: number | null = null
  for (const dia of dias) {
    corriendo =
      anterior !== null && dia - anterior === UN_DIA_MS ? corriendo + 1 : 1
    maxima = Math.max(maxima, corriendo)
    anterior = dia
  }

  // Actual: se cuenta hacia atrás desde hoy. Si hoy todavía no se marcó, eso
  // no rompe la racha por sí solo —el día no ha terminado— así que se empieza
  // desde ayer.
  const hoy = new Date()
  let cursor = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  if (!diasCumplidos.has(cursor)) cursor -= UN_DIA_MS

  let actual = 0
  while (diasCumplidos.has(cursor)) {
    actual++
    cursor -= UN_DIA_MS
  }

  return { actual, maxima }
}
