import { queryOptions } from '@tanstack/react-query'

import {
  calcularRachaEntrenamiento,
  listarEjerciciosRutina,
  listarEjerciciosSesion,
  obtenerResumenRutinas,
  obtenerResumenSesiones,
} from '#/lib/fitness.functions'

/**
 * Claves y opciones de consulta de entrenamientos, en un solo lugar para que
 * el loader de la ruta y las mutaciones invaliden exactamente la misma clave.
 */

export const RUTINAS_KEY = ['rutinas'] as const

export function rutinasQueryOptions() {
  return queryOptions({
    queryKey: RUTINAS_KEY,
    queryFn: () => obtenerResumenRutinas(),
  })
}

export const SESIONES_KEY = ['sesiones-entrenamiento'] as const

export function sesionesQueryOptions() {
  return queryOptions({
    queryKey: SESIONES_KEY,
    queryFn: () => obtenerResumenSesiones(),
  })
}

export const RACHA_ENTRENAMIENTO_KEY = ['racha-entrenamiento'] as const

export function rachaEntrenamientoQueryOptions() {
  return queryOptions({
    queryKey: RACHA_ENTRENAMIENTO_KEY,
    queryFn: () => calcularRachaEntrenamiento(),
  })
}

export function ejerciciosRutinaKey(rutinaId: string) {
  return ['rutinas', rutinaId, 'ejercicios'] as const
}

export function ejerciciosRutinaQueryOptions(rutinaId: string) {
  return queryOptions({
    queryKey: ejerciciosRutinaKey(rutinaId),
    queryFn: () => listarEjerciciosRutina({ data: { rutinaId } }),
  })
}

export function ejerciciosSesionKey(sesionId: string) {
  return ['sesiones-entrenamiento', sesionId, 'ejercicios'] as const
}

export function ejerciciosSesionQueryOptions(sesionId: string) {
  return queryOptions({
    queryKey: ejerciciosSesionKey(sesionId),
    queryFn: () => listarEjerciciosSesion({ data: { sesionId } }),
  })
}
