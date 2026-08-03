import { z } from 'zod'

import { fechaSchema } from '#/lib/schemas'

/**
 * Validación de rutinas, sus ejercicios, sesiones de entrenamiento y los
 * ejercicios realmente realizados en cada sesión. Compartida entre cliente y
 * servidor: sin imports de Prisma ni de sesión.
 */

const nombreSchema = z
  .string()
  .trim()
  .min(1, 'El nombre es obligatorio')
  .max(120)
const enteroPositivo = z.number().int().positive()
const pesoSchema = z.number().positive().nullable()

export const listarRutinasSchema = z.object({
  /** Incluye las archivadas. Por defecto solo se listan las activas. */
  incluirInactivas: z.boolean().default(false),
})

export const crearRutinaSchema = z.object({
  nombre: nombreSchema,
  descripcion: z.string().trim().max(500).nullable().optional(),
})

export const actualizarRutinaSchema = z.object({
  id: z.string().min(1),
  nombre: nombreSchema.optional(),
  descripcion: z.string().trim().max(500).nullable().optional(),
  /** Archivar (false) conserva las sesiones que la usaron; reactivar vuelve a mostrarla. */
  activo: z.boolean().optional(),
})

export const reordenarRutinasSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
})

export const crearEjercicioRutinaSchema = z.object({
  rutinaId: z.string().min(1),
  nombre: nombreSchema,
  seriesObjetivo: enteroPositivo,
  repeticionesObjetivo: enteroPositivo,
  pesoObjetivo: pesoSchema.optional(),
})

export const listarEjerciciosRutinaSchema = z.object({
  rutinaId: z.string().min(1),
})

export const crearSesionSchema = fechaSchema.extend({
  rutinaId: z.string().min(1).nullable().optional(),
  duracionMinutos: enteroPositivo.nullable().optional(),
  notas: z.string().trim().max(500).nullable().optional(),
})

export const crearEjercicioSesionSchema = z.object({
  sesionId: z.string().min(1),
  nombre: nombreSchema,
  series: enteroPositivo,
  repeticiones: enteroPositivo,
  peso: pesoSchema.optional(),
})

export const listarEjerciciosSesionSchema = z.object({
  sesionId: z.string().min(1),
})

export const copiarEjerciciosDeRutinaSchema = z.object({
  sesionId: z.string().min(1),
})
