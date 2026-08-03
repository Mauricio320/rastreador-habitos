import { z } from 'zod'

import { fechaSchema, mesSchema } from '#/lib/schemas'
import { estadoRegistroSchema } from '#/lib/habits.schemas'

/**
 * Validación de retos, sus registros diarios y sus actualizaciones mensuales.
 * Compartida entre cliente y servidor: sin imports de Prisma ni de sesión.
 */

const nombreSchema = z
  .string()
  .trim()
  .min(1, 'El nombre es obligatorio')
  .max(120)
const metaSchema = z.number().int().min(1).max(366).nullable()

export const crearRetoSchema = z
  .object({
    nombre: nombreSchema,
    descripcion: z.string().trim().max(500).nullable().optional(),
    fechaInicio: fechaSchema,
    fechaFin: fechaSchema,
    meta: metaSchema.optional(),
  })
  .refine((data) => diaNumero(data.fechaFin) >= diaNumero(data.fechaInicio), {
    message: 'La fecha de fin no puede ser anterior a la de inicio',
    path: ['fechaFin'],
  })

export const actualizarRetoSchema = z
  .object({
    id: z.string().min(1),
    nombre: nombreSchema.optional(),
    descripcion: z.string().trim().max(500).nullable().optional(),
    fechaInicio: fechaSchema.optional(),
    fechaFin: fechaSchema.optional(),
    meta: metaSchema.optional(),
  })
  .refine(
    (data) =>
      !data.fechaInicio ||
      !data.fechaFin ||
      diaNumero(data.fechaFin) >= diaNumero(data.fechaInicio),
    {
      message: 'La fecha de fin no puede ser anterior a la de inicio',
      path: ['fechaFin'],
    },
  )

export const reordenarRetosSchema = z.object({
  /** Todos los ids del usuario, en el orden final deseado. */
  ids: z.array(z.string().min(1)).min(1),
})

const diaDelRetoSchema = fechaSchema.extend({
  retoId: z.string().min(1),
})

export const marcarRegistroRetoSchema = diaDelRetoSchema.extend({
  estado: estadoRegistroSchema,
})

export const desmarcarRegistroRetoSchema = diaDelRetoSchema

export const guardarActualizacionRetoSchema = mesSchema.extend({
  retoId: z.string().min(1),
  contenido: z
    .string()
    .trim()
    .min(1, 'Escribe algo antes de guardar')
    .max(4000),
})

export const listarActualizacionesSchema = z.object({
  retoId: z.string().min(1),
})

/** Convierte un triple {anio,mes,dia} en un número comparable, solo para el `.refine` de arriba. */
function diaNumero(fecha: { anio: number; mes: number; dia: number }): number {
  return fecha.anio * 10000 + fecha.mes * 100 + fecha.dia
}
