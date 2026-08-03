/**
 * Formato de cifras y fechas del sistema.
 *
 * Todo se muestra en es-CO, igual que la plantilla original: coma decimal
 * ("87,1%") y nombres de mes en español.
 */

const LOCALE = 'es-CO'

/** "87,1%" — el valor entra como fracción 0..1 o como porcentaje 0..100. */
export function formatPercent(
  value: number,
  {
    decimals = 1,
    asFraction = false,
  }: { decimals?: number; asFraction?: boolean } = {},
): string {
  const pct = asFraction ? value * 100 : value
  return `${new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(pct)}%`
}

/** "211/310" */
export function formatRatio(done: number, total: number): string {
  return `${formatNumber(done)}/${formatNumber(total)}`
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat(LOCALE).format(value)
}

/** "$ 1.240.000" — pesos colombianos enteros, sin decimales. */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value)
}

/**
 * Igual que formatCurrency, pero para una moneda arbitraria (la que tenga
 * configurado el precio de Stripe). `currency` es un código ISO en cualquier
 * capitalización: "cop", "USD"…
 */
export function formatCurrencyIn(value: number, currency: string): string {
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: currency.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(value)
}

/** Porcentaje de cumplimiento, acotado a [0, ∞). Devuelve 0 si no hay total. */
export function completionRate(done: number, total: number): number {
  if (total <= 0) return 0
  return (done / total) * 100
}

/** "Julio" — `month` es 0-indexado, igual que Date. */
export function formatMonthName(
  month: number,
  year = new Date().getFullYear(),
): string {
  const name = new Intl.DateTimeFormat(LOCALE, { month: 'long' }).format(
    new Date(year, month, 1),
  )
  return name.charAt(0).toUpperCase() + name.slice(1)
}

export function formatMonthNames(
  year = new Date().getFullYear(),
): Array<string> {
  return Array.from({ length: 12 }, (_, m) => formatMonthName(m, year))
}

/** "15 de julio de 2026" */
export function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long' }).format(date)
}

/**
 * Igual que formatLongDate, pero para fechas leídas de una columna
 * `@db.Date` (RegistroHabito.fecha, Reto.fechaInicio/fechaFin,
 * MetaAhorro.fechaObjetivo, AporteAhorro.fecha…). Postgres las devuelve
 * como medianoche UTC; formatearlas con la zona horaria local del
 * navegador desplaza el día un puesto en husos horarios negativos como
 * America/Bogota. Ver la nota completa en src/lib/date-columns.ts.
 */
export function formatLongDateUTC(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(date)
}

/** Iniciales del día de la semana empezando en lunes: l m m j v s d */
export const WEEKDAY_INITIALS = ['l', 'm', 'm', 'j', 'v', 's', 'd'] as const

/** Nombres completos, para etiquetas accesibles. */
export const WEEKDAY_NAMES = [
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
  'domingo',
] as const

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

/** Índice 0..6 con la semana empezando en lunes. */
export function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7
}

export interface MonthDay {
  /** Día del mes, 1..31 */
  day: number
  date: Date
  /** 0..6, lunes = 0 */
  weekday: number
  /** Semana del mes a la que pertenece, empezando en 0 */
  week: number
}

export interface MonthWeek {
  /** Número de semana visible: 1, 2, 3… */
  index: number
  label: string
  days: Array<MonthDay>
}

/**
 * Agrupa los días del mes en semanas de lunes a domingo, igual que la
 * plantilla original (SEMANA 1 … SEMANA 5). La primera y la última semana
 * pueden estar incompletas.
 */
export function getWeeksOfMonth(year: number, month: number): Array<MonthWeek> {
  const total = daysInMonth(year, month)
  const weeks: Array<MonthWeek> = []
  let current: Array<MonthDay> = []
  let weekNumber = 0

  for (let day = 1; day <= total; day++) {
    const date = new Date(year, month, day)
    const weekday = weekdayIndex(date)

    if (weekday === 0 && current.length > 0) {
      weeks.push({
        index: weekNumber + 1,
        label: `Semana ${weekNumber + 1}`,
        days: current,
      })
      weekNumber++
      current = []
    }

    current.push({ day, date, weekday, week: weekNumber })
  }

  if (current.length > 0) {
    weeks.push({
      index: weekNumber + 1,
      label: `Semana ${weekNumber + 1}`,
      days: current,
    })
  }

  return weeks
}

export function getDaysOfMonth(year: number, month: number): Array<MonthDay> {
  return getWeeksOfMonth(year, month).flatMap((w) => w.days)
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}
