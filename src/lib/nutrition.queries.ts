import { queryOptions } from '@tanstack/react-query'

import {
  obtenerCaloriasDiariasDelMes,
  obtenerMetaNutricional,
  obtenerResumenDia,
} from '#/lib/nutrition.functions'

/**
 * Claves y opciones de consulta de alimentación, en un solo lugar para que
 * el loader de la ruta y las mutaciones invaliden exactamente la misma clave.
 */

export function diaKey(anio: number, mes: number, dia: number) {
  return ['alimentacion', 'dia', anio, mes, dia] as const
}

export function resumenDiaQueryOptions(anio: number, mes: number, dia: number) {
  return queryOptions({
    queryKey: diaKey(anio, mes, dia),
    queryFn: () => obtenerResumenDia({ data: { anio, mes, dia } }),
  })
}

export function caloriasMesKey(anio: number, mes: number) {
  return ['alimentacion', 'calorias-mes', anio, mes] as const
}

export function caloriasMesQueryOptions(anio: number, mes: number) {
  return queryOptions({
    queryKey: caloriasMesKey(anio, mes),
    queryFn: () => obtenerCaloriasDiariasDelMes({ data: { anio, mes } }),
  })
}

export const META_NUTRICIONAL_KEY = ['alimentacion', 'meta'] as const

export function metaNutricionalQueryOptions() {
  return queryOptions({
    queryKey: META_NUTRICIONAL_KEY,
    queryFn: () => obtenerMetaNutricional(),
  })
}
