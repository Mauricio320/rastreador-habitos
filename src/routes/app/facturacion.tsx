import { useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import { CreditCardIcon, ExternalLinkIcon } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'

import { PageHeader } from '#/components/layout/page-header'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { MetricTable } from '#/components/data'
import type { Metric } from '#/components/data'

import {
  abrirPortalFacturacion,
  iniciarCheckout,
} from '#/lib/billing.functions'
import {
  estadoFacturacionQueryOptions,
  resumenFacturacionQueryOptions,
} from '#/lib/billing.queries'
import { formatLongDate, formatNumber } from '#/lib/format'

const searchSchema = z.object({
  checkout: z.enum(['exito', 'cancelado']).optional(),
})

export const Route = createFileRoute('/app/facturacion')({
  validateSearch: searchSchema,
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(resumenFacturacionQueryOptions()),
      context.queryClient.ensureQueryData(estadoFacturacionQueryOptions()),
    ])
  },
  head: () => ({ meta: [{ title: 'Facturación · Rastreador de Hábitos' }] }),
  component: FacturacionPage,
})

const ESTADO_STRIPE_LABEL: Record<string, string> = {
  active: 'Activa',
  trialing: 'En prueba',
  past_due: 'Pago pendiente',
  canceled: 'Cancelada',
  incomplete: 'Incompleta',
  incomplete_expired: 'Expirada',
  unpaid: 'Sin pagar',
}

function FacturacionPage() {
  const search = Route.useSearch()

  const resumen = useSuspenseQuery(resumenFacturacionQueryOptions())
  const estado = useSuspenseQuery(estadoFacturacionQueryOptions())
  const { plan, suscripcion, limite, uso } = resumen.data

  useEffect(() => {
    if (search.checkout === 'exito') {
      toast.success(
        'Pago confirmado. Puede tardar unos segundos en reflejarse aquí.',
      )
    } else if (search.checkout === 'cancelado') {
      toast('No se completó el pago.')
    }
  }, [search.checkout])

  const iniciarCheckoutFn = useServerFn(iniciarCheckout)
  const abrirPortalFn = useServerFn(abrirPortalFacturacion)

  const checkoutMutation = useMutation({
    mutationFn: () => iniciarCheckoutFn(),
    onSuccess: (url) => {
      window.location.href = url
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : 'No se pudo iniciar el pago',
      )
    },
  })

  const portalMutation = useMutation({
    mutationFn: () => abrirPortalFn(),
    onSuccess: (url) => {
      window.location.href = url
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : 'No se pudo abrir el portal',
      )
    },
  })

  const filas: Array<Metric> = uso.map((item) => ({
    label: item.etiqueta,
    value:
      plan === 'PRO'
        ? 'Ilimitado'
        : `${formatNumber(item.usados)}/${formatNumber(limite)}`,
  }))

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Tu cuenta"
        title="Facturación"
        description="Tu plan actual y el uso frente al cupo del plan Free."
        actions={
          <Badge variant={plan === 'PRO' ? 'default' : 'outline'}>{plan}</Badge>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel p-5">
          <p className="kicker mb-3">Uso actual</p>
          <MetricTable rows={filas} />
        </div>

        <div className="panel flex flex-col gap-4 p-5">
          {plan === 'PRO' ? (
            <>
              <div>
                <p className="kicker mb-1">Suscripción Pro</p>
                <p className="t-subheadline text-fg">
                  Estado:{' '}
                  <span className="font-medium text-fg">
                    {suscripcion?.estado
                      ? (ESTADO_STRIPE_LABEL[suscripcion.estado] ??
                        suscripcion.estado)
                      : '—'}
                  </span>
                </p>
                {suscripcion?.periodoActualFin ? (
                  <p className="t-footnote text-fg-muted">
                    {suscripcion.canceladaAlFinalizarPeriodo
                      ? `Se cancela el ${formatLongDate(suscripcion.periodoActualFin)}.`
                      : `Se renueva el ${formatLongDate(suscripcion.periodoActualFin)}.`}
                  </p>
                ) : null}
              </div>
              <Button
                variant="outline"
                onClick={() => portalMutation.mutate()}
                loading={portalMutation.isPending}
              >
                <ExternalLinkIcon />
                Gestionar suscripción
              </Button>
            </>
          ) : (
            <>
              <div>
                <p className="kicker mb-1">Mejora a Pro</p>
                <p className="t-subheadline text-fg-muted">
                  Quita el cupo de {formatNumber(limite)} en hábitos, retos,
                  metas de ahorro y rutinas.
                </p>
              </div>
              {estado.data.configurado ? (
                <Button
                  onClick={() => checkoutMutation.mutate()}
                  loading={checkoutMutation.isPending}
                >
                  <CreditCardIcon />
                  Mejorar a Pro
                </Button>
              ) : (
                <p className="t-footnote text-fg-subtle">
                  La facturación todavía no está configurada en este entorno.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
