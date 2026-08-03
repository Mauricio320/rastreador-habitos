import { FlameIcon } from 'lucide-react'

import { cn } from '#/lib/utils'

interface StreakBadgeProps {
  /** Días consecutivos cumplidos ahora mismo. */
  current: number
  /** Mejor racha histórica. */
  best?: number
  size?: 'sm' | 'default'
  className?: string
}

/**
 * Racha de días consecutivos.
 *
 * No existe en la plantilla de hoja de cálculo: es lo que una aplicación sí
 * puede calcular sola y el motivo principal por el que alguien deja el Excel.
 */
export function StreakBadge({
  current,
  best,
  size = 'default',
  className,
}: StreakBadgeProps) {
  const active = current > 0

  return (
    <span
      // Píldora sin contorno: el relleno de color ya la separa de la capa.
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium',
        size === 'sm' ? 'px-2 py-0.5 t-caption-1' : 'px-2.5 py-1 t-footnote',
        active ? 'bg-amber-dim text-amber' : 'bg-fill-3 text-fg-muted',
        className,
      )}
    >
      <FlameIcon
        className={size === 'sm' ? 'size-3' : 'size-3.5'}
        strokeWidth={2.2}
        aria-hidden="true"
      />
      <span className="num">{current}</span>
      <span>{current === 1 ? 'día' : 'días'}</span>
      {typeof best === 'number' ? (
        <span className="font-normal opacity-70">
          <span className="sr-only">, mejor racha </span>
          <span aria-hidden="true">· máx. </span>
          <span className="num">{best}</span>
        </span>
      ) : null}
    </span>
  )
}
