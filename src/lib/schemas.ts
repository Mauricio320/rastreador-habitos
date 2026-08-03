import { z } from 'zod'

/**
 * Validación compartida entre cliente y servidor.
 *
 * Este archivo no importa nada de servidor (Prisma, sesión): es seguro
 * importarlo desde un componente. Los `.schemas.ts` de cada dominio
 * (habits.schemas.ts, monthly.schemas.ts) construyen sobre estos.
 */

/** Identifica un registro propio del usuario. La pertenencia se valida en el servidor. */
export const idSchema = z.object({
  id: z.string().min(1),
})

/**
 * Año y mes de un periodo. `mes` es 0-indexado, igual que Date y que
 * src/lib/format.ts — nunca lo desplaces al cruzar la frontera de red.
 */
export const mesSchema = z.object({
  anio: z.number().int().min(2000).max(2100),
  mes: z.number().int().min(0).max(11),
})

/**
 * Un día concreto, como triple anio/mes/dia — nunca como Date ni string ISO:
 * así el servidor decide cómo construir el valor para la columna @db.Date
 * correspondiente (ver src/lib/date-columns.ts).
 */
export const fechaSchema = z.object({
  anio: z.number().int().min(2000).max(2100),
  mes: z.number().int().min(0).max(11),
  dia: z.number().int().min(1).max(31),
})
