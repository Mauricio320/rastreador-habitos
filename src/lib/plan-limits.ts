/**
 * Límites del plan Free. Solo se aplican sobre las entidades "de plan"
 * (hábitos, retos, metas de ahorro, rutinas): lo que el usuario configura una
 * vez y reutiliza. Los registros de bitácora que cuelgan de ellas —
 * RegistroHabito, RegistroReto, AporteAhorro, RegistroComida,
 * SesionEntrenamiento— no tienen límite: son historial, no "cupos".
 *
 * El plan PRO no tiene límite en ninguna. El número exacto (3) es el mismo
 * para las cuatro entidades a propósito: una sola cifra que explicar en la
 * página de precios, en vez de una tabla de excepciones.
 *
 * Este archivo no importa Prisma a propósito: la página `/precios` (código
 * de cliente) necesita `FREE_LIMIT` y no puede arrastrar `@prisma/adapter-pg`
 * al bundle del navegador. La validación contra la base vive en
 * `plan-limits.server.ts`.
 */
export const FREE_LIMIT = 3

export type EntidadDePlan = 'habitos' | 'retos' | 'metasAhorro' | 'rutinas'

export const MENSAJE_LIMITE: Record<EntidadDePlan, string> = {
  habitos: `El plan Free admite hasta ${FREE_LIMIT} hábitos activos. Archiva uno o mejora a Pro para tener ilimitados.`,
  retos: `El plan Free admite hasta ${FREE_LIMIT} retos. Elimina uno o mejora a Pro para tener ilimitados.`,
  metasAhorro: `El plan Free admite hasta ${FREE_LIMIT} metas de ahorro activas. Archiva una o mejora a Pro para tener ilimitadas.`,
  rutinas: `El plan Free admite hasta ${FREE_LIMIT} rutinas activas. Archiva una o mejora a Pro para tener ilimitadas.`,
}
