import { createServerFn } from '@tanstack/react-start'

import { ensureSession } from '#/lib/auth.functions'
import * as fitness from '#/lib/fitness.server'
import {
  actualizarRutinaSchema,
  copiarEjerciciosDeRutinaSchema,
  crearEjercicioRutinaSchema,
  crearEjercicioSesionSchema,
  crearRutinaSchema,
  crearSesionSchema,
  listarEjerciciosRutinaSchema,
  listarEjerciciosSesionSchema,
  listarRutinasSchema,
  reordenarRutinasSchema,
} from '#/lib/fitness.schemas'
import { idSchema } from '#/lib/schemas'

// --- Rutinas -------------------------------------------------------------------

export const listarRutinas = createServerFn({ method: 'GET' })
  .validator(listarRutinasSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.listarRutinas(session.user.id, data)
  })

export const obtenerResumenRutinas = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await ensureSession()
    return fitness.obtenerResumenRutinas(session.user.id)
  },
)

export const crearRutina = createServerFn({ method: 'POST' })
  .validator(crearRutinaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.crearRutina(session.user.id, data)
  })

export const actualizarRutina = createServerFn({ method: 'POST' })
  .validator(actualizarRutinaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.actualizarRutina(session.user.id, data)
  })

export const reordenarRutinas = createServerFn({ method: 'POST' })
  .validator(reordenarRutinasSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.reordenarRutinas(session.user.id, data.ids)
  })

export const crearEjercicioRutina = createServerFn({ method: 'POST' })
  .validator(crearEjercicioRutinaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.crearEjercicioRutina(session.user.id, data)
  })

export const eliminarEjercicioRutina = createServerFn({ method: 'POST' })
  .validator(idSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.eliminarEjercicioRutina(session.user.id, data.id)
  })

export const listarEjerciciosRutina = createServerFn({ method: 'GET' })
  .validator(listarEjerciciosRutinaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.listarEjerciciosRutina(session.user.id, data.rutinaId)
  })

// --- Sesiones --------------------------------------------------------------------

export const obtenerResumenSesiones = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await ensureSession()
    return fitness.obtenerResumenSesiones(session.user.id)
  },
)

export const crearSesion = createServerFn({ method: 'POST' })
  .validator(crearSesionSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.crearSesion(session.user.id, data)
  })

export const eliminarSesion = createServerFn({ method: 'POST' })
  .validator(idSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.eliminarSesion(session.user.id, data.id)
  })

export const crearEjercicioSesion = createServerFn({ method: 'POST' })
  .validator(crearEjercicioSesionSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.crearEjercicioSesion(session.user.id, data)
  })

export const eliminarEjercicioSesion = createServerFn({ method: 'POST' })
  .validator(idSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.eliminarEjercicioSesion(session.user.id, data.id)
  })

export const listarEjerciciosSesion = createServerFn({ method: 'GET' })
  .validator(listarEjerciciosSesionSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.listarEjerciciosSesion(session.user.id, data.sesionId)
  })

export const copiarEjerciciosDeRutina = createServerFn({ method: 'POST' })
  .validator(copiarEjerciciosDeRutinaSchema)
  .handler(async ({ data }) => {
    const session = await ensureSession()
    return fitness.copiarEjerciciosDeRutina(session.user.id, data.sesionId)
  })

export const calcularRachaEntrenamiento = createServerFn({
  method: 'GET',
}).handler(async () => {
  const session = await ensureSession()
  return fitness.calcularRachaEntrenamiento(session.user.id)
})
