import { createServerFn } from '@tanstack/react-start'

import { ensureSession } from '#/lib/auth.functions'
import * as savings from '#/lib/savings.server'
import {
  actualizarMetaSchema,
  crearAporteSchema,
  crearMetaSchema,
  listarAportesSchema,
  listarMetasSchema,
  reordenarMetasSchema,
} from '#/lib/savings.schemas'
import { idSchema } from '#/lib/schemas'

export const listarMetas = createServerFn({ method: 'GET' })
  .validator(listarMetasSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return savings.listarMetas(session.user.id, data)
  })

/** Todas las metas del usuario, con progreso y estado ya calculados. */
export const obtenerResumenMetas = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await ensureSession()
    return savings.obtenerResumenMetas(session.user.id)
  },
)

export const crearMeta = createServerFn({ method: 'POST' })
  .validator(crearMetaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return savings.crearMeta(session.user.id, data)
  })

export const actualizarMeta = createServerFn({ method: 'POST' })
  .validator(actualizarMetaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return savings.actualizarMeta(session.user.id, data)
  })

export const reordenarMetas = createServerFn({ method: 'POST' })
  .validator(reordenarMetasSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return savings.reordenarMetas(session.user.id, data.ids)
  })

export const crearAporte = createServerFn({ method: 'POST' })
  .validator(crearAporteSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return savings.crearAporte(session.user.id, data)
  })

export const eliminarAporte = createServerFn({ method: 'POST' })
  .validator(idSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return savings.eliminarAporte(session.user.id, data.id)
  })

export const listarAportes = createServerFn({ method: 'GET' })
  .validator(listarAportesSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return savings.listarAportes(session.user.id, data.metaAhorroId)
  })
