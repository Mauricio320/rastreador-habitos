import Stripe from 'stripe'

import { prisma } from '#/lib/db'
import { FREE_LIMIT } from '#/lib/plan-limits'

/**
 * Integración con Stripe: checkout de la suscripción Pro, portal de cliente
 * y reconciliación vía webhook.
 *
 * Nada de esto se prueba contra Stripe real sin STRIPE_SECRET_KEY,
 * STRIPE_WEBHOOK_SECRET y STRIPE_PRICE_ID_PRO configuradas (ver
 * .env.example). Sin esas variables, `obtenerConfiguracionFacturacion`
 * devuelve `configurado: false` y la UI lo dice en vez de romper — nunca se
 * lanza una excepción a mitad de un flujo de checkout por falta de claves.
 */

let cliente: Stripe | null | undefined

/** Cliente de Stripe, o null si no hay STRIPE_SECRET_KEY configurada. */
function obtenerCliente(): Stripe | null {
  if (cliente !== undefined) return cliente

  const secretKey = process.env.STRIPE_SECRET_KEY
  cliente = secretKey ? new Stripe(secretKey) : null
  return cliente
}

export function obtenerConfiguracionFacturacion() {
  return {
    configurado: Boolean(
      process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_ID_PRO,
    ),
  }
}

export async function obtenerSuscripcion(userId: string) {
  return prisma.suscripcion.findUnique({ where: { userId } })
}

/**
 * Monedas para las que Stripe expresa `unit_amount` en la unidad completa en
 * vez de en centésimas (no existe "centavo" en yenes, por ejemplo). La lista
 * es la que documenta Stripe; no incluye COP, que sí usa centavos.
 */
const MONEDAS_SIN_DECIMALES = new Set([
  'bif',
  'clp',
  'djf',
  'gnf',
  'jpy',
  'kmf',
  'krw',
  'mga',
  'pyg',
  'rwf',
  'ugx',
  'vnd',
  'vuv',
  'xaf',
  'xof',
  'xpf',
])

export interface PrecioPro {
  /** Monto ya en la unidad principal de la moneda (pesos, dólares…), no en centavos. */
  monto: number
  /** Código ISO en minúscula, tal como lo entrega Stripe: 'cop', 'usd'… */
  moneda: string
  intervalo: Stripe.Price.Recurring.Interval
}

/**
 * Precio del plan Pro, leído en vivo de Stripe — nunca hardcodeado en el
 * código, para no mostrar una cifra que no coincida con lo que de verdad se
 * cobra. Devuelve null si la facturación no está configurada o si el precio
 * no existe/no es recurrente.
 */
export async function obtenerPrecioPro(): Promise<PrecioPro | null> {
  const stripe = obtenerCliente()
  const priceId = process.env.STRIPE_PRICE_ID_PRO
  if (!stripe || !priceId) return null

  try {
    const price = await stripe.prices.retrieve(priceId)
    if (price.unit_amount === null || !price.recurring) return null

    const divisor = MONEDAS_SIN_DECIMALES.has(price.currency) ? 1 : 100

    return {
      monto: price.unit_amount / divisor,
      moneda: price.currency,
      intervalo: price.recurring.interval,
    }
  } catch (error) {
    console.error('No se pudo leer el precio de Stripe:', error)
    return null
  }
}

export interface UsoDelPlan {
  entidad: string
  etiqueta: string
  usados: number
}

export interface ResumenFacturacion {
  plan: 'FREE' | 'PRO'
  suscripcion: Awaited<ReturnType<typeof obtenerSuscripcion>>
  limite: number
  uso: Array<UsoDelPlan>
}

/** Todo lo que necesita la página de facturación, en una sola llamada. */
export async function obtenerResumenFacturacion(
  userId: string,
): Promise<ResumenFacturacion> {
  const [user, suscripcion, habitos, retos, metasAhorro, rutinas] =
    await Promise.all([
      prisma.user.findUniqueOrThrow({
        where: { id: userId },
        select: { plan: true },
      }),
      obtenerSuscripcion(userId),
      prisma.habito.count({ where: { userId, activo: true } }),
      prisma.reto.count({ where: { userId } }),
      prisma.metaAhorro.count({ where: { userId, activo: true } }),
      prisma.rutina.count({ where: { userId, activo: true } }),
    ])

  return {
    plan: user.plan,
    suscripcion,
    limite: FREE_LIMIT,
    uso: [
      { entidad: 'habitos', etiqueta: 'Hábitos activos', usados: habitos },
      { entidad: 'retos', etiqueta: 'Retos', usados: retos },
      {
        entidad: 'metasAhorro',
        etiqueta: 'Metas de ahorro activas',
        usados: metasAhorro,
      },
      { entidad: 'rutinas', etiqueta: 'Rutinas activas', usados: rutinas },
    ],
  }
}

/**
 * Crea (o reutiliza) el cliente de Stripe del usuario y devuelve la URL de
 * una sesión de Checkout en modo suscripción. El caller redirige el
 * navegador a esa URL — no hay Stripe Elements embebido, todo pasa por la
 * página alojada de Stripe.
 */
export async function crearSesionCheckout(
  userId: string,
  data: { email: string; urlExito: string; urlCancelado: string },
) {
  const stripe = obtenerCliente()
  const priceId = process.env.STRIPE_PRICE_ID_PRO

  if (!stripe || !priceId) {
    throw new Error(
      'La facturación todavía no está configurada en este entorno.',
    )
  }

  const existente = await prisma.suscripcion.findUnique({ where: { userId } })

  const customerId =
    existente?.stripeCustomerId ??
    (
      await stripe.customers.create({
        email: data.email,
        metadata: { userId },
      })
    ).id

  if (!existente) {
    await prisma.suscripcion.create({
      data: { userId, stripeCustomerId: customerId },
    })
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: data.urlExito,
    cancel_url: data.urlCancelado,
    client_reference_id: userId,
  })

  if (!session.url) {
    throw new Error('Stripe no devolvió una URL de checkout.')
  }

  return session.url
}

/** URL del portal de facturación de Stripe, para gestionar o cancelar la suscripción. */
export async function crearSesionPortal(userId: string, urlRetorno: string) {
  const stripe = obtenerCliente()
  if (!stripe) {
    throw new Error(
      'La facturación todavía no está configurada en este entorno.',
    )
  }

  const suscripcion = await prisma.suscripcion.findUnique({ where: { userId } })
  if (!suscripcion) {
    throw new Error('Todavía no tienes una suscripción de Stripe.')
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: suscripcion.stripeCustomerId,
    return_url: urlRetorno,
  })

  return session.url
}

/**
 * Verifica la firma del webhook y devuelve el evento ya tipado. Lanza si la
 * firma no es válida — el caller responde 400 en ese caso, nunca 200.
 */
export function verificarEventoWebhook(
  cuerpoCrudo: string,
  firma: string,
): Stripe.Event {
  const stripe = obtenerCliente()
  const secreto = process.env.STRIPE_WEBHOOK_SECRET

  if (!stripe || !secreto) {
    throw new Error('El webhook de Stripe no está configurado en este entorno.')
  }

  return stripe.webhooks.constructEvent(cuerpoCrudo, firma, secreto)
}

/** Estados de Stripe que dan derecho al plan Pro. Todo lo demás cae a Free. */
const ESTADOS_PRO = new Set(['active', 'trialing'])

async function sincronizarDesdeSuscripcionStripe(
  subscription: Stripe.Subscription,
) {
  const existente = await prisma.suscripcion.findUnique({
    where: { stripeCustomerId: subscription.customer as string },
  })
  if (!existente) return

  // .at(0) en vez de [0]: Stripe tipa el array como no vacío, pero en
  // teoría una suscripción sin líneas es posible (p. ej. tras borrarlas
  // todas) y .at() sí tipa el resultado como opcional.
  const item = subscription.items.data.at(0)
  const periodoActualFin = item?.current_period_end
    ? new Date(item.current_period_end * 1000)
    : null

  await prisma.suscripcion.update({
    where: { userId: existente.userId },
    data: {
      stripeSubscriptionId: subscription.id,
      stripePriceId: item?.price.id ?? null,
      estado: subscription.status,
      periodoActualFin,
      canceladaAlFinalizarPeriodo: subscription.cancel_at_period_end,
    },
  })

  await prisma.user.update({
    where: { id: existente.userId },
    data: { plan: ESTADOS_PRO.has(subscription.status) ? 'PRO' : 'FREE' },
  })
}

/**
 * Aplica un evento de webhook ya verificado. Solo reacciona a los eventos
 * que cambian el plan; el resto se ignora en silencio (Stripe envía muchos
 * tipos de evento que no nos interesan).
 */
export async function procesarEventoWebhook(event: Stripe.Event) {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object
      if (session.mode !== 'subscription' || !session.subscription) return

      const stripe = obtenerCliente()
      if (!stripe) return

      const subscriptionId =
        typeof session.subscription === 'string'
          ? session.subscription
          : session.subscription.id
      const subscription = await stripe.subscriptions.retrieve(subscriptionId)
      await sincronizarDesdeSuscripcionStripe(subscription)
      return
    }

    case 'customer.subscription.updated':
    case 'customer.subscription.created': {
      await sincronizarDesdeSuscripcionStripe(event.data.object)
      return
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object
      const existente = await prisma.suscripcion.findUnique({
        where: { stripeCustomerId: subscription.customer as string },
      })
      if (!existente) return

      await prisma.suscripcion.update({
        where: { userId: existente.userId },
        data: { estado: 'canceled', canceladaAlFinalizarPeriodo: false },
      })
      await prisma.user.update({
        where: { id: existente.userId },
        data: { plan: 'FREE' },
      })
      return
    }

    default:
      return
  }
}
