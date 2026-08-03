import { queryOptions } from '@tanstack/react-query'

import {
  listarActualizaciones,
  obtenerResumenRetos,
} from '#/lib/challenges.functions'

/**
 * Claves y opciones de consulta de retos, en un solo lugar para que el loader
 * de la ruta y las mutaciones invaliden exactamente la misma clave.
 */

export const RETOS_KEY = ['retos'] as const

export function retosQueryOptions() {
  return queryOptions({
    queryKey: RETOS_KEY,
    queryFn: () => obtenerResumenRetos(),
  })
}

export function actualizacionesKey(retoId: string) {
  return ['retos', retoId, 'actualizaciones'] as const
}

export function actualizacionesQueryOptions(retoId: string) {
  return queryOptions({
    queryKey: actualizacionesKey(retoId),
    queryFn: () => listarActualizaciones({ data: { retoId } }),
  })
}
