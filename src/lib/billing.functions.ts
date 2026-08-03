import { createServerFn } from '@tanstack/react-start'

import { ensureSession } from '#/lib/auth.functions'
import * as billing from '#/lib/billing.server'

/** URL canónica de la app: donde Stripe debe devolver al usuario tras pagar o cancelar. */
function baseUrl(): string {
  return process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'
}

export const obtenerEstadoFacturacion = createServerFn({
  method: 'GET',
}).handler(async () => {
  return billing.obtenerConfiguracionFacturacion()
})

/** Precio real del plan Pro, leído de Stripe. Público: lo usa /precios sin sesión. */
export const obtenerPrecioPro = createServerFn({ method: 'GET' }).handler(
  async () => {
    return billing.obtenerPrecioPro()
  },
)

/** Plan actual, suscripción y uso frente al límite del plan Free. */
export const obtenerResumenFacturacion = createServerFn({
  method: 'GET',
}).handler(async () => {
  const session = await ensureSession()
  return billing.obtenerResumenFacturacion(session.user.id)
})

/** Devuelve la URL de Checkout de Stripe a la que redirigir al usuario. */
export const iniciarCheckout = createServerFn({ method: 'POST' }).handler(
  async () => {
    const session = await ensureSession()

    return billing.crearSesionCheckout(session.user.id, {
      email: session.user.email,
      urlExito: `${baseUrl()}/app/facturacion?checkout=exito`,
      urlCancelado: `${baseUrl()}/app/facturacion?checkout=cancelado`,
    })
  },
)

/** Devuelve la URL del portal de Stripe para gestionar o cancelar la suscripción. */
export const abrirPortalFacturacion = createServerFn({
  method: 'POST',
}).handler(async () => {
  const session = await ensureSession()
  return billing.crearSesionPortal(
    session.user.id,
    `${baseUrl()}/app/facturacion`,
  )
})
