/**
 * Datos de ejemplo para el catálogo del design system.
 *
 * Solo se usan en /design-system. Nada de esto sobrevive a la etapa 2: cuando
 * exista la base de datos, la página del catálogo seguirá usando estos datos
 * para no depender de la red.
 */

import type { HabitRow, HabitStatus } from '#/components/data/types'
import { daysInMonth } from '#/lib/format'

export const DEMO_YEAR = 2026
/** Julio, igual que la plantilla de referencia. */
export const DEMO_MONTH = 6

export const DEMO_HABITS = [
  { id: 'gym', name: 'Ir al gimnasio', target: 20 },
  { id: 'agua', name: 'Tomar agua' },
  { id: 'correr', name: 'Correr 5 km' },
  { id: 'gratitud', name: 'Agradecer' },
  { id: 'madrugar', name: 'Levantarme 5 AM' },
  { id: 'leer', name: 'Leer 10 páginas' },
  { id: 'dormir', name: 'Dormir 8:30 PM' },
  { id: 'macros', name: 'Contabilizar mis macros' },
  { id: 'redes', name: 'No usar redes sociales' },
  { id: 'meditar', name: 'Meditar 10 minutos' },
]

/**
 * Generador determinista: la misma semilla produce siempre la misma matriz,
 * de modo que el catálogo no cambia entre recargas ni entre servidor y cliente.
 */
function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

export function buildDemoRows(
  year = DEMO_YEAR,
  month = DEMO_MONTH,
): Array<HabitRow> {
  const total = daysInMonth(year, month)
  const today = new Date()
  const isCurrentMonth =
    today.getFullYear() === year && today.getMonth() === month

  return DEMO_HABITS.map((habit, habitIndex) => {
    const records: Record<number, HabitStatus> = {}

    for (let day = 1; day <= total; day++) {
      if (isCurrentMonth && day > today.getDate()) {
        records[day] = 'futuro'
        continue
      }

      const roll = pseudoRandom(habitIndex * 97 + day * 13)
      // Cada hábito tiene una tasa de cumplimiento distinta, para que el
      // ranking del catálogo tenga variedad.
      const rate = 0.35 + ((habitIndex * 7) % 10) / 18

      records[day] =
        roll < rate ? 'cumplido' : roll < rate + 0.25 ? 'fallado' : 'vacio'
    }

    return { habit, records }
  })
}

export function countStatus(row: HabitRow, status: HabitStatus): number {
  return Object.values(row.records).filter((s) => s === status).length
}

/** Porcentaje de cumplimiento diario del mes, para las barras de la cabecera. */
export function buildDailyPercentages(rows: Array<HabitRow>, days: number) {
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1
    const registrable = rows.filter((r) => r.records[day] !== 'futuro')
    if (registrable.length === 0) return 0
    const done = registrable.filter((r) => r.records[day] === 'cumplido').length
    return (done / registrable.length) * 100
  })
}
