import { queryOptions } from '@tanstack/react-query'

import { listarAportes, obtenerResumenMetas } from '#/lib/savings.functions'

/**
 * Claves y opciones de consulta de ahorros, en un solo lugar para que el
 * loader de la ruta y las mutaciones invaliden exactamente la misma clave.
 */

export const METAS_KEY = ['metas-ahorro'] as const

export function metasQueryOptions() {
  return queryOptions({
    queryKey: METAS_KEY,
    queryFn: () => obtenerResumenMetas(),
  })
}

export function aportesKey(metaAhorroId: string) {
  return ['metas-ahorro', metaAhorroId, 'aportes'] as const
}

export function aportesQueryOptions(metaAhorroId: string) {
  return queryOptions({
    queryKey: aportesKey(metaAhorroId),
    queryFn: () => listarAportes({ data: { metaAhorroId } }),
  })
}
