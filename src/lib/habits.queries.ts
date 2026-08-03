import { queryOptions } from '@tanstack/react-query'

import { obtenerResumenDelMes } from '#/lib/habits.functions'

/**
 * Claves y opciones de consulta de hábitos, en un solo lugar para que el
 * loader de la ruta y las mutaciones invaliden exactamente la misma clave.
 */

export function resumenKey(anio: number, mes: number) {
  return ['habitos', 'resumen', anio, mes] as const
}

export function resumenDelMesQueryOptions(anio: number, mes: number) {
  return queryOptions({
    queryKey: resumenKey(anio, mes),
    queryFn: () => obtenerResumenDelMes({ data: { anio, mes } }),
  })
}
