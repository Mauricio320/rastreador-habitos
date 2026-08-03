import type { HabitRow, HabitStatus } from '#/components/data/types'
import type { Metric } from '#/components/data/metric-table'
import type { RankingEntry } from '#/components/data/ranking-list'
import { completionRate, formatNumber, formatPercent } from '#/lib/format'

/**
 * vacío → cumplido → fallado → vacío. `null` significa "no hacer nada" (día
 * futuro, o fuera del rango de un reto). La usan tanto Hábitos como Retos:
 * cualquier celda de un día se marca con el mismo ciclo de tres estados.
 */
export function siguienteEstado(actual: HabitStatus): HabitStatus | null {
  if (actual === 'futuro') return null
  if (actual === 'vacio') return 'cumplido'
  if (actual === 'cumplido') return 'fallado'
  return 'vacio'
}

/**
 * Agregados calculados a partir de `HabitRow[]` (la misma forma que consume
 * `HabitGrid`). Puro: sin Prisma ni fetch, así que corre igual en el
 * servidor o en el cliente al recalcular por el filtro de semana.
 */

export interface MonthStats {
  overallPercent: number
  metrics: Array<Metric>
  ranking: Array<RankingEntry>
}

/**
 * `days` es el subconjunto de días a considerar (todo el mes o una sola
 * semana, según `PeriodSelector`). Los días 'futuro' no cuentan ni en el
 * numerador ni en el denominador: aún no han pasado.
 */
export function computeMonthStats(
  filas: Array<HabitRow>,
  days: Array<number>,
): MonthStats {
  let totalCumplido = 0
  let totalRegistrable = 0
  const ranking: Array<RankingEntry> = []

  for (const fila of filas) {
    let cumplido = 0
    let registrable = 0

    for (const day of days) {
      const status = fila.records[day]
      if (status === 'futuro') continue
      registrable++
      if (status === 'cumplido') cumplido++
    }

    totalCumplido += cumplido
    totalRegistrable += registrable

    const base = fila.habit.target ?? registrable
    ranking.push({
      id: fila.habit.id,
      label: fila.habit.name,
      value: completionRate(cumplido, base),
    })
  }

  const overallPercent = completionRate(totalCumplido, totalRegistrable)

  return {
    overallPercent,
    ranking,
    metrics: [
      { label: '% completado', value: formatPercent(overallPercent) },
      { label: 'Completado', value: formatNumber(totalCumplido) },
      {
        label: 'Incompleto',
        value: formatNumber(totalRegistrable - totalCumplido),
      },
      {
        label: 'Total de hábitos',
        value: formatNumber(filas.length),
        emphasis: true,
      },
    ],
  }
}

/** Porcentaje de cumplimiento de cada día del mes, para `DailyBarChart`. */
export function computeDailyPercentages(
  filas: Array<HabitRow>,
  totalDias: number,
): Array<number> {
  return Array.from({ length: totalDias }, (_, i) => {
    const day = i + 1
    const registrables = filas.filter((f) => f.records[day] !== 'futuro')
    if (registrables.length === 0) return 0
    const cumplidos = registrables.filter((f) => f.records[day] === 'cumplido')
    return completionRate(cumplidos.length, registrables.length)
  })
}
