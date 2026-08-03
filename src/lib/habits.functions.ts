import { createServerFn } from '@tanstack/react-start'

import { ensureSession } from '#/lib/auth.functions'
import * as habitos from '#/lib/habits.server'
import {
  actualizarHabitoSchema,
  crearHabitoSchema,
  desmarcarRegistroSchema,
  listarHabitosSchema,
  marcarRegistroSchema,
  reordenarHabitosSchema,
} from '#/lib/habits.schemas'
import { mesSchema } from '#/lib/schemas'

export const listarHabitos = createServerFn({ method: 'GET' })
  .validator(listarHabitosSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return habitos.listarHabitos(session.user.id, data)
  })

export const crearHabito = createServerFn({ method: 'POST' })
  .validator(crearHabitoSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return habitos.crearHabito(session.user.id, data)
  })

export const actualizarHabito = createServerFn({ method: 'POST' })
  .validator(actualizarHabitoSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return habitos.actualizarHabito(session.user.id, data)
  })

export const reordenarHabitos = createServerFn({ method: 'POST' })
  .validator(reordenarHabitosSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return habitos.reordenarHabitos(session.user.id, data.ids)
  })

/** Hábitos del mes ya combinados con sus registros, listos para `HabitGrid`. */
export const obtenerFilasDelMes = createServerFn({ method: 'GET' })
  .validator(mesSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return habitos.obtenerFilasDelMes(session.user.id, data.anio, data.mes)
  })

/** Filas del mes + racha actual/máxima de cada hábito: todo lo que pinta el dashboard. */
export const obtenerResumenDelMes = createServerFn({ method: 'GET' })
  .validator(mesSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return habitos.obtenerResumenDelMes(session.user.id, data.anio, data.mes)
  })

export const marcarRegistro = createServerFn({ method: 'POST' })
  .validator(marcarRegistroSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return habitos.marcarRegistro(session.user.id, data)
  })

export const desmarcarRegistro = createServerFn({ method: 'POST' })
  .validator(desmarcarRegistroSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return habitos.desmarcarRegistro(session.user.id, data)
  })
