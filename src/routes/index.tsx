import { Link, createFileRoute } from '@tanstack/react-router'
import {
  BarChart3,
  CalendarCheck,
  LineChart,
  MonitorSmartphone,
} from 'lucide-react'

import { Button } from '#/components/ui/button'
import { PublicHeader } from '#/components/layout/public-header'
import { MODULES } from '#/lib/navigation'
import { getSession } from '#/lib/auth.functions'

export const Route = createFileRoute('/')({
  loader: async () => {
    const session = await getSession()
    return { conSesion: Boolean(session) }
  },
  component: Landing,
})

const FEATURES = [
  {
    icon: CalendarCheck,
    title: 'Registro diario',
    description:
      'Marca tus hábitos en una matriz de todo el mes, sin abrir una hoja de cálculo.',
  },
  {
    icon: BarChart3,
    title: 'Panel de control',
    description:
      'Progreso general, ranking de constancia y resumen semanal en una sola vista.',
  },
  {
    icon: LineChart,
    title: 'Resumen mensual',
    description:
      'Cierra el mes con métricas reales y arrastra tus objetivos al siguiente.',
  },
  {
    icon: MonitorSmartphone,
    title: 'Desde cualquier dispositivo',
    description:
      'Tus registros se sincronizan: apunta desde el móvil y revisa en el escritorio.',
  },
]

function Landing() {
  const { conSesion } = Route.useLoaderData()

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader conSesion={conSesion} />

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <section className="max-w-2xl">
          <p className="kicker mb-2">Rastrea mejor · Organízate · Logra más</p>
          <h1 className="t-large-title text-fg sm:text-[3.25rem] sm:leading-[1.06] sm:tracking-[-0.022em]">
            Tus hábitos, medidos de verdad
          </h1>
          <p className="mt-4 t-title-3 font-normal text-fg-muted">
            Registro diario, seguimiento de constancia y resumen mensual basado
            en lo que realmente hiciste. Sin fórmulas rotas ni pestañas
            infinitas.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link to={conSesion ? '/app/habitos' : '/crear-cuenta'}>
                {conSesion ? 'Ir a la app' : 'Crear cuenta gratis'}
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <Link to="/precios">Ver precios</Link>
            </Button>
          </div>
          <p className="mt-3 t-footnote text-fg-subtle">
            El plan Free incluye los cinco módulos, sin tarjeta de crédito.
          </p>
        </section>

        <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <article key={feature.title} className="panel p-5">
              <feature.icon
                className="size-7 text-teal"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <h2 className="mt-3 t-headline text-fg">{feature.title}</h2>
              <p className="mt-1 t-subheadline text-fg-muted">
                {feature.description}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-20">
          <h2 className="t-title-1 text-fg">Todo en un mismo lugar</h2>
          <p className="mt-2 max-w-prose t-subheadline text-fg-muted">
            El rastreador es el núcleo, pero el plan incluye los módulos que
            completan el método.
          </p>

          {/* Lista agrupada: una sola tarjeta con filas separadas por
              hairlines, en vez de seis tarjetas sueltas. */}
          <ul className="panel mt-6 overflow-hidden">
            {MODULES.map((module) => (
              <li
                key={module.id}
                className="flex min-h-11 items-center gap-3 border-b border-line px-4 py-3 last:border-0"
              >
                <module.icon
                  className="size-5 shrink-0 text-fg-subtle"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="t-body text-fg">{module.label}</p>
                  <p className="t-footnote text-fg-muted">
                    {module.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <p className="mx-auto max-w-6xl px-4 t-footnote text-fg-subtle sm:px-6">
          Rastreador de Hábitos
        </p>
      </footer>
    </div>
  )
}
