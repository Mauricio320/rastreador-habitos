import { queryOptions } from '@tanstack/react-query'

import { listarObjetivos, obtenerNota } from '#/lib/monthly.functions'

/**
 * Claves y opciones de consulta de objetivos y nota mensual, en un solo lugar
 * para que el loader de la ruta y las mutaciones invaliden exactamente la
 * misma clave.
 */

export function objetivosKey(anio: number, mes: number) {
  return ['objetivos', anio, mes] as const
}

export function objetivosQueryOptions(anio: number, mes: number) {
  return queryOptions({
    queryKey: objetivosKey(anio, mes),
    queryFn: () => listarObjetivos({ data: { anio, mes } }),
  })
}

export function notaKey(anio: number, mes: number) {
  return ['nota-mensual', anio, mes] as const
}

export function notaQueryOptions(anio: number, mes: number) {
  return queryOptions({
    queryKey: notaKey(anio, mes),
    queryFn: () => obtenerNota({ data: { anio, mes } }),
  })
}
