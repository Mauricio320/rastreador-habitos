import { createServerFn } from '@tanstack/react-start'

import { ensureSession } from '#/lib/auth.functions'
import * as monthly from '#/lib/monthly.server'
import {
  actualizarObjetivoSchema,
  crearObjetivoSchema,
  guardarNotaSchema,
} from '#/lib/monthly.schemas'
import { idSchema, mesSchema } from '#/lib/schemas'

export const listarObjetivos = createServerFn({ method: 'GET' })
  .validator(mesSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return monthly.listarObjetivos(session.user.id, data.anio, data.mes)
  })

export const crearObjetivo = createServerFn({ method: 'POST' })
  .validator(crearObjetivoSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return monthly.crearObjetivo(session.user.id, data)
  })

export const actualizarObjetivo = createServerFn({ method: 'POST' })
  .validator(actualizarObjetivoSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return monthly.actualizarObjetivo(session.user.id, data)
  })

export const alternarObjetivo = createServerFn({ method: 'POST' })
  .validator(idSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return monthly.alternarObjetivo(session.user.id, data.id)
  })

export const eliminarObjetivo = createServerFn({ method: 'POST' })
  .validator(idSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return monthly.eliminarObjetivo(session.user.id, data.id)
  })

export const obtenerNota = createServerFn({ method: 'GET' })
  .validator(mesSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return monthly.obtenerNota(session.user.id, data.anio, data.mes)
  })

export const guardarNota = createServerFn({ method: 'POST' })
  .validator(guardarNotaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return monthly.guardarNota(session.user.id, data)
  })
