import { queryOptions } from '@tanstack/react-query'

import {
  obtenerEstadoFacturacion,
  obtenerPrecioPro,
  obtenerResumenFacturacion,
} from '#/lib/billing.functions'

export const RESUMEN_FACTURACION_KEY = ['facturacion', 'resumen'] as const

export function resumenFacturacionQueryOptions() {
  return queryOptions({
    queryKey: RESUMEN_FACTURACION_KEY,
    queryFn: () => obtenerResumenFacturacion(),
  })
}

export const ESTADO_FACTURACION_KEY = ['facturacion', 'estado'] as const

export function estadoFacturacionQueryOptions() {
  return queryOptions({
    queryKey: ESTADO_FACTURACION_KEY,
    queryFn: () => obtenerEstadoFacturacion(),
  })
}

export const PRECIO_PRO_KEY = ['facturacion', 'precio-pro'] as const

export function precioProQueryOptions() {
  return queryOptions({
    queryKey: PRECIO_PRO_KEY,
    queryFn: () => obtenerPrecioPro(),
  })
}
