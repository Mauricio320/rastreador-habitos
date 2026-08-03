import { z } from 'zod'

import { fechaSchema } from '#/lib/schemas'

/**
 * Validación de metas de ahorro y sus aportes. Compartida entre cliente y
 * servidor: sin imports de Prisma ni de sesión.
 */

const nombreSchema = z
  .string()
  .trim()
  .min(1, 'El nombre es obligatorio')
  .max(120)
const fechaObjetivoSchema = fechaSchema.nullable()

export const listarMetasSchema = z.object({
  /** Incluye las archivadas. Por defecto solo se listan las activas. */
  incluirInactivas: z.boolean().default(false),
})

export const crearMetaSchema = z.object({
  nombre: nombreSchema,
  descripcion: z.string().trim().max(500).nullable().optional(),
  montoMeta: z.number().int().positive('El monto debe ser mayor que cero'),
  fechaObjetivo: fechaObjetivoSchema.optional(),
})

export const actualizarMetaSchema = z.object({
  id: z.string().min(1),
  nombre: nombreSchema.optional(),
  descripcion: z.string().trim().max(500).nullable().optional(),
  montoMeta: z
    .number()
    .int()
    .positive('El monto debe ser mayor que cero')
    .optional(),
  fechaObjetivo: fechaObjetivoSchema.optional(),
  /** Archivar (false) conserva el historial de aportes; reactivar vuelve a mostrarla. */
  activo: z.boolean().optional(),
})

export const reordenarMetasSchema = z.object({
  /** Todos los ids del usuario, en el orden final deseado. */
  ids: z.array(z.string().min(1)).min(1),
})

export const crearAporteSchema = fechaSchema.extend({
  metaAhorroId: z.string().min(1),
  /** Positivo = depósito, negativo = retiro. Nunca cero. */
  monto: z
    .number()
    .int()
    .refine((v) => v !== 0, 'El monto no puede ser cero'),
  nota: z.string().trim().max(200).nullable().optional(),
})

export const listarAportesSchema = z.object({
  metaAhorroId: z.string().min(1),
})
