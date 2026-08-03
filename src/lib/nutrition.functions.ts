import { createServerFn } from '@tanstack/react-start'

import { ensureSession } from '#/lib/auth.functions'
import * as nutrition from '#/lib/nutrition.server'
import {
  caloriasDelMesSchema,
  crearComidaSchema,
  diaSchema,
  guardarMetaNutricionalSchema,
} from '#/lib/nutrition.schemas'
import { idSchema } from '#/lib/schemas'

export const obtenerMetaNutricional = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await ensureSession()
    return nutrition.obtenerMetaNutricional(session.user.id)
  },
)

export const guardarMetaNutricional = createServerFn({ method: 'POST' })
  .validator(guardarMetaNutricionalSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return nutrition.guardarMetaNutricional(session.user.id, data)
  })

export const limpiarMetaNutricional = createServerFn({
  method: 'POST',
}).handler(async () => {
  const session = await ensureSession()
  return nutrition.limpiarMetaNutricional(session.user.id)
})

export const crearComida = createServerFn({ method: 'POST' })
  .validator(crearComidaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return nutrition.crearComida(session.user.id, data)
  })

export const eliminarComida = createServerFn({ method: 'POST' })
  .validator(idSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return nutrition.eliminarComida(session.user.id, data.id)
  })

/** Comidas del día, sus totales y la meta nutricional, en una sola llamada. */
export const obtenerResumenDia = createServerFn({ method: 'GET' })
  .validator(diaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return nutrition.obtenerResumenDia(
      session.user.id,
      data.anio,
      data.mes,
      data.dia,
    )
  })

export const obtenerCaloriasDiariasDelMes = createServerFn({ method: 'GET' })
  .validator(caloriasDelMesSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return nutrition.obtenerCaloriasDiariasDelMes(
      session.user.id,
      data.anio,
      data.mes,
    )
  })
