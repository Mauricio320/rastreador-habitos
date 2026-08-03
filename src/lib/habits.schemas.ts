import { z } from 'zod'

import { mesSchema } from '#/lib/schemas'

/**
 * Validación de hábitos y registros. Compartida entre cliente y servidor:
 * sin imports de Prisma ni de sesión.
 */

const nombreSchema = z
  .string()
  .trim()
  .min(1, 'El nombre es obligatorio')
  .max(120)
const metaSchema = z.number().int().min(1).max(31).nullable()

export const listarHabitosSchema = z.object({
  /** Incluye los archivados. Por defecto solo se listan los activos. */
  incluirInactivos: z.boolean().default(false),
})

export const crearHabitoSchema = z.object({
  nombre: nombreSchema,
  meta: metaSchema.optional(),
})

export const actualizarHabitoSchema = z.object({
  id: z.string().min(1),
  nombre: nombreSchema.optional(),
  meta: metaSchema.optional(),
  /** Archivar (false) conserva el historial; reactivar vuelve a mostrarlo. */
  activo: z.boolean().optional(),
})

export const reordenarHabitosSchema = z.object({
  /** Todos los ids del usuario, en el orden final deseado. */
  ids: z.array(z.string().min(1)).min(1),
})

export const estadoRegistroSchema = z.enum(['cumplido', 'fallado'])

const diaDelMesSchema = mesSchema.extend({
  dia: z.number().int().min(1).max(31),
})

export const marcarRegistroSchema = diaDelMesSchema.extend({
  habitoId: z.string().min(1),
  estado: estadoRegistroSchema,
})

export const desmarcarRegistroSchema = diaDelMesSchema.extend({
  habitoId: z.string().min(1),
})
