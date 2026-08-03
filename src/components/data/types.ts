/**
 * Tipos de presentación de los componentes de datos.
 *
 * Son deliberadamente independientes del esquema de base de datos: los
 * componentes reciben lo que necesitan pintar, no filas de Prisma. Cuando
 * llegue la etapa 2, la capa de servidor mapea sus modelos a estas formas.
 */

/** Estado de un día concreto para un hábito. */
export type HabitStatus =
  /** Sin marcar. */
  | 'vacio'
  /** Marcado como cumplido. */
  | 'cumplido'
  /** Marcado explícitamente como fallado. */
  | 'fallado'
  /** Día futuro: no se puede registrar todavía. */
  | 'futuro'

export interface Habit {
  id: string
  name: string
  /** Meta de días cumplidos en el periodo, para calcular el porcentaje. */
  target?: number
}

/** Registros de un hábito indexados por día del mes (1..31). */
export type HabitRecords = Record<number, HabitStatus>

export interface HabitRow {
  habit: Habit
  records: HabitRecords
}
