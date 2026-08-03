import { Link, createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { CheckIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { PublicHeader } from '#/components/layout/public-header'
import { getSession } from '#/lib/auth.functions'
import { precioProQueryOptions } from '#/lib/billing.queries'
import { FREE_LIMIT } from '#/lib/plan-limits'
import { formatCurrencyIn } from '#/lib/format'

export const Route = createFileRoute('/precios')({
  loader: async ({ context }) => {
    const [session] = await Promise.all([
      getSession(),
      context.queryClient.ensureQueryData(precioProQueryOptions()),
    ])
    return { conSesion: Boolean(session) }
  },
  head: () => ({ meta: [{ title: 'Precios · Rastreador de Hábitos' }] }),
  component: PreciosPage,
})

const INTERVALO_LABEL: Record<string, string> = {
  day: 'día',
  week: 'semana',
  month: 'mes',
  year: 'año',
}

const CARACTERISTICAS_FREE = [
  `Hasta ${FREE_LIMIT} hábitos activos`,
  `Hasta ${FREE_LIMIT} retos`,
  `Hasta ${FREE_LIMIT} metas de ahorro activas`,
  `Hasta ${FREE_LIMIT} rutinas de entrenamiento activas`,
  'Registro de comidas y sesiones sin límite',
  'Los cinco módulos incluidos',
]

const CARACTERISTICAS_PRO = [
  'Todo lo del plan Free',
  'Hábitos activos ilimitados',
  'Retos ilimitados',
  'Metas de ahorro activas ilimitadas',
  'Rutinas de entrenamiento activas ilimitadas',
]

function PreciosPage() {
  const { conSesion } = Route.useLoaderData()
  const precioQuery = useSuspenseQuery(precioProQueryOptions())
  const precio = precioQuery.data

  const hrefPro = conSesion ? '/app/facturacion' : '/crear-cuenta'

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader conSesion={conSesion} />

      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <section className="max-w-2xl">
          <p className="kicker mb-2">Precios</p>
          <h1 className="t-large-title text-fg sm:text-[3rem] sm:leading-[1.08] sm:tracking-[-0.02em]">
            Empieza gratis, mejora cuando lo necesites
          </h1>
          <p className="mt-4 t-title-3 font-normal text-fg-muted">
            El plan Free cubre los cinco módulos, con un cupo por tipo de
            elemento. El plan Pro lo quita.
          </p>
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Free */}
          <div className="panel flex flex-col gap-6 p-6">
            <div>
              <p className="kicker mb-2">Free</p>
              <p className="flex items-baseline gap-1">
                <span className="num t-large-title text-fg">$0</span>
                <span className="t-subheadline text-fg-muted">
                  para siempre
                </span>
              </p>
            </div>

            <ul className="flex flex-1 flex-col gap-2.5">
              {CARACTERISTICAS_FREE.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckIcon
                    className="mt-0.5 size-4 shrink-0 text-fg-muted"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span className="t-subheadline text-fg">{item}</span>
                </li>
              ))}
            </ul>

            <Button variant="secondary" size="lg" asChild>
              <Link to={conSesion ? '/app/habitos' : '/crear-cuenta'}>
                {conSesion ? 'Ya la tienes' : 'Crear cuenta gratis'}
              </Link>
            </Button>
          </div>

          {/* Pro */}
          <div className="panel relative flex flex-col gap-6 p-6 ring-2 ring-teal">
            <span className="absolute -top-3 left-6 rounded-full bg-teal px-2.5 py-0.5 t-caption-1 font-medium text-on-accent">
              Sin límites
            </span>

            <div>
              <p className="kicker mb-2 text-teal">Pro</p>
              {precio ? (
                <p className="flex items-baseline gap-1">
                  <span className="num t-large-title text-fg">
                    {formatCurrencyIn(precio.monto, precio.moneda)}
                  </span>
                  <span className="t-subheadline text-fg-muted">
                    / {INTERVALO_LABEL[precio.intervalo] ?? precio.intervalo}
                  </span>
                </p>
              ) : (
                <p className="t-title-3 font-normal text-fg-muted">
                  Precio disponible próximamente
                </p>
              )}
            </div>

            <ul className="flex flex-1 flex-col gap-2.5">
              {CARACTERISTICAS_PRO.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckIcon
                    className="mt-0.5 size-4 shrink-0 text-teal"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span className="t-subheadline text-fg">{item}</span>
                </li>
              ))}
            </ul>

            <Button size="lg" disabled={!precio} asChild={Boolean(precio)}>
              {precio ? (
                <Link to={hrefPro}>
                  {conSesion ? 'Mejorar a Pro' : 'Crear cuenta y mejorar a Pro'}
                </Link>
              ) : (
                <span>Próximamente</span>
              )}
            </Button>
          </div>
        </section>

        <p className="mt-10 t-footnote text-fg-subtle">
          Los límites del plan Free se cuentan por elementos activos: archivar
          un hábito, una meta de ahorro o una rutina libera su cupo. Los
          registros diarios (comidas, sesiones de entrenamiento, aportes) no
          tienen límite en ningún plan.
        </p>
      </main>

      <footer className="border-t border-line py-8">
        <p className="mx-auto max-w-5xl px-4 t-footnote text-fg-subtle sm:px-6">
          Rastreador de Hábitos
        </p>
      </footer>
    </div>
  )
}
