import { z } from 'zod'

import { fechaSchema, mesSchema } from '#/lib/schemas'

/**
 * Validación de la meta nutricional y del registro de comidas. Compartida
 * entre cliente y servidor: sin imports de Prisma ni de sesión.
 */

export const tipoComidaSchema = z.enum([
  'desayuno',
  'almuerzo',
  'cena',
  'snack',
])

/** Cada macro es independiente: alguien puede querer contar solo calorías. */
const macroSchema = z.number().int().nonnegative().nullable()

export const guardarMetaNutricionalSchema = z.object({
  calorias: macroSchema.optional(),
  proteina: macroSchema.optional(),
  carbohidratos: macroSchema.optional(),
  grasa: macroSchema.optional(),
})

export const crearComidaSchema = fechaSchema.extend({
  tipo: tipoComidaSchema,
  descripcion: z.string().trim().min(1, 'Describe qué comiste').max(200),
  calorias: macroSchema.optional(),
  proteina: macroSchema.optional(),
  carbohidratos: macroSchema.optional(),
  grasa: macroSchema.optional(),
})

export const diaSchema = fechaSchema

export const caloriasDelMesSchema = mesSchema
