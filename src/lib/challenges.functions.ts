import { createServerFn } from '@tanstack/react-start'

import { ensureSession } from '#/lib/auth.functions'
import * as retos from '#/lib/challenges.server'
import {
  actualizarRetoSchema,
  crearRetoSchema,
  desmarcarRegistroRetoSchema,
  guardarActualizacionRetoSchema,
  listarActualizacionesSchema,
  marcarRegistroRetoSchema,
  reordenarRetosSchema,
} from '#/lib/challenges.schemas'
import { idSchema } from '#/lib/schemas'

/** Todos los retos del usuario, con progreso, estado y racha ya calculados. */
export const obtenerResumenRetos = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await ensureSession()
    return retos.obtenerResumenRetos(session.user.id)
  },
)

export const crearReto = createServerFn({ method: 'POST' })
  .validator(crearRetoSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return retos.crearReto(session.user.id, data)
  })

export const actualizarReto = createServerFn({ method: 'POST' })
  .validator(actualizarRetoSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return retos.actualizarReto(session.user.id, data)
  })

export const eliminarReto = createServerFn({ method: 'POST' })
  .validator(idSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return retos.eliminarReto(session.user.id, data.id)
  })

export const reordenarRetos = createServerFn({ method: 'POST' })
  .validator(reordenarRetosSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return retos.reordenarRetos(session.user.id, data.ids)
  })

export const marcarRegistroReto = createServerFn({ method: 'POST' })
  .validator(marcarRegistroRetoSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return retos.marcarRegistroReto(session.user.id, data)
  })

export const desmarcarRegistroReto = createServerFn({ method: 'POST' })
  .validator(desmarcarRegistroRetoSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return retos.desmarcarRegistroReto(session.user.id, data)
  })

export const listarActualizaciones = createServerFn({ method: 'GET' })
  .validator(listarActualizacionesSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return retos.listarActualizaciones(session.user.id, data.retoId)
  })

export const guardarActualizacion = createServerFn({ method: 'POST' })
  .validator(guardarActualizacionRetoSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return retos.guardarActualizacion(session.user.id, data)
  })
