import { TrendingDownIcon, TrendingUpIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { formatPercent } from '#/lib/format'
import { cn } from '#/lib/utils'

interface StatCardProps {
  label: string
  /** Valor ya formateado: "87,1 %", "211/310", "$ 1.240.000". */
  value: string
  /** Texto pequeño bajo el valor. */
  caption?: string
  icon?: LucideIcon
  /** Variación respecto al periodo anterior, en puntos porcentuales. */
  delta?: number
  className?: string
}

/**
 * Tarjeta de métrica genérica.
 *
 * Es el componente que comparten los cinco módulos: cualquier resumen —
 * hábitos, ahorro, calorías, series de entrenamiento— se muestra aquí en lugar
 * de inventar una tarjeta nueva por módulo.
 */
export function StatCard({
  label,
  value,
  caption,
  icon: Icon,
  delta,
  className,
}: StatCardProps) {
  const hasDelta = typeof delta === 'number' && delta !== 0
  const positive = (delta ?? 0) > 0
  const TrendIcon = positive ? TrendingUpIcon : TrendingDownIcon

  return (
    <div className={cn('panel flex flex-col gap-1.5 p-4', className)}>
      <div className="flex items-center gap-1.5">
        {Icon ? (
          <Icon
            className="size-4 shrink-0 text-fg-subtle"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        ) : null}
        <span className="truncate t-footnote text-fg-muted">{label}</span>
      </div>

      <div className="flex flex-wrap items-baseline gap-2">
        <span className="num t-title-1 text-fg">{value}</span>
        {hasDelta ? (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 t-footnote font-medium',
              positive ? 'text-success' : 'text-danger',
            )}
          >
            <TrendIcon
              className="size-3.5"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span className="num">
              {formatPercent(Math.abs(delta), { decimals: 1 })}
            </span>
            <span className="sr-only">
              {positive ? 'de aumento' : 'de descenso'} respecto al periodo
              anterior
            </span>
          </span>
        ) : null}
      </div>

      {caption ? <p className="t-footnote text-fg-subtle">{caption}</p> : null}
    </div>
  )
}
