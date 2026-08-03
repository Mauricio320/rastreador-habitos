import { z } from 'zod'

import { mesSchema } from '#/lib/schemas'

/**
 * Validación de objetivos del mes y de la nota mensual. Compartida entre
 * cliente y servidor: sin imports de Prisma ni de sesión.
 */

export const crearObjetivoSchema = mesSchema.extend({
  etiqueta: z.string().trim().min(1, 'La etiqueta es obligatoria').max(160),
})

export const actualizarObjetivoSchema = z.object({
  id: z.string().min(1),
  etiqueta: z.string().trim().min(1).max(160),
})

export const guardarNotaSchema = mesSchema.extend({
  contenido: z.string().max(20000),
})
