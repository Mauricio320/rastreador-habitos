import { createFileRoute } from '@tanstack/react-router'

import {
  procesarEventoWebhook,
  verificarEventoWebhook,
} from '#/lib/billing.server'

/**
 * Endpoint de webhooks de Stripe. Configúralo en el dashboard de Stripe
 * apuntando a `<BETTER_AUTH_URL>/api/webhooks/stripe`, con al menos los
 * eventos: checkout.session.completed, customer.subscription.updated,
 * customer.subscription.deleted.
 *
 * La firma se verifica contra el cuerpo crudo de la petición — nunca contra
 * un JSON re-serializado, porque el hash no coincidiría.
 */
export const Route = createFileRoute('/api/webhooks/stripe')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const firma = request.headers.get('stripe-signature')
        if (!firma) {
          return new Response('Falta la cabecera stripe-signature', {
            status: 400,
          })
        }

        const cuerpoCrudo = await request.text()

        try {
          const evento = verificarEventoWebhook(cuerpoCrudo, firma)
          await procesarEventoWebhook(evento)
          return new Response(null, { status: 200 })
        } catch (error) {
          console.error('Webhook de Stripe rechazado:', error)
          return new Response('Firma inválida', { status: 400 })
        }
      },
    },
  },
})
