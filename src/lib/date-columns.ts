/**
 * Ayudas para columnas `@db.Date` (RegistroHabito.fecha, RegistroReto.fecha,
 * Reto.fechaInicio/fechaFin).
 *
 * Postgres no le conoce zona horaria a una columna `date`: el driver siempre
 * la devuelve como medianoche UTC, sin importar cómo se escribió. Construir o
 * leer estos campos con hora local (`new Date(anio, mes, dia)` / `.getDate()`,
 * la convención de src/lib/format.ts para el resto de la app) desplaza el día
 * en zonas horarias negativas — en Bogotá (UTC-5) un registro del día 4 se
 * leía como día 3. Por eso todo lo que toque una de estas columnas pasa
 * siempre por estas tres funciones, nunca por Date en hora local.
 */

/** Construye el valor a guardar en una columna @db.Date. */
export function fechaUTC(anio: number, mes: number, dia: number): Date {
  return new Date(Date.UTC(anio, mes, dia))
}

/** Reduce una fecha leída de una columna @db.Date a un contador de día comparable. */
export function diaUTC(fecha: Date): number {
  return Date.UTC(
    fecha.getUTCFullYear(),
    fecha.getUTCMonth(),
    fecha.getUTCDate(),
  )
}

/** El mismo contador de día, para el "hoy" del servidor. */
export function hoyUTC(): number {
  const hoy = new Date()
  return Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
}

/**
 * Las tres funciones de abajo son para el cliente: convierten entre una
 * fecha ya leída de una columna @db.Date y el valor de texto que entiende
 * `<input type="date">`, y dan el triple anio/mes/dia de "hoy" para acciones
 * que el usuario dispara ahora mismo (p. ej. "marcar hoy"). Sin imports de
 * servidor, así que son seguras de usar en cualquier ruta.
 */

/** "2026-07-15", a partir de una fecha leída de una columna @db.Date. */
export function toDateInputValue(fecha: Date): string {
  const anio = fecha.getUTCFullYear()
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getUTCDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

/** El triple inverso al de arriba, para enviar de vuelta al servidor. */
export function fromDateInputValue(value: string): {
  anio: number
  mes: number
  dia: number
} {
  const [anio, mes, dia] = value.split('-').map(Number)
  return { anio, mes: mes - 1, dia }
}

/** anio/mes/dia de "hoy" en hora local del navegador. */
export function hoyTriple(): { anio: number; mes: number; dia: number } {
  const hoy = new Date()
  return { anio: hoy.getFullYear(), mes: hoy.getMonth(), dia: hoy.getDate() }
}
