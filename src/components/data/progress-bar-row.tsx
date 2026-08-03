import { accentBg } from '#/lib/accents'
import type { Accent } from '#/lib/accents'
import { formatPercent, formatRatio } from '#/lib/format'
import { cn } from '#/lib/utils'

interface ProgressBarRowProps {
  label: string
  /** Días cumplidos en el periodo. */
  done: number
  /** Días posibles del periodo. */
  total: number
  /**
   * Meta propia del hábito. Si se define, el porcentaje se calcula contra ella
   * y puede superar el 100 %, igual que en la plantilla original.
   */
  target?: number
  accent?: Accent
  className?: string
}

/**
 * Una fila del bloque "Progreso general": barra, porcentaje y recuento.
 */
export function ProgressBarRow({
  label,
  done,
  total,
  target,
  accent = 'coral',
  className,
}: ProgressBarRowProps) {
  const base = target ?? total
  const percent = base > 0 ? (done / base) * 100 : 0
  const width = Math.min(percent, 100)

  return (
    <div className={cn('flex min-h-11 items-center gap-3', className)}>
      <span className="min-w-0 flex-1 truncate t-subheadline text-fg">
        {label}
      </span>

      <span className="num w-10 shrink-0 text-right t-footnote text-fg-muted">
        {formatPercent(percent, { decimals: 0 })}
      </span>

      {/* Pista de 6 pt con extremos redondeados, como los indicadores de
          progreso del sistema: el relleno translúcido deja ver la capa.
          Se encoge antes que la etiqueta: el nombre del hábito manda. */}
      <div
        className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-fill-3 lg:w-32"
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${formatRatio(done, base)}`}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-700 ease-[var(--ease-spring)]',
            accentBg[accent],
          )}
          style={{ width: `${width}%` }}
        />
      </div>

      <span className="num w-12 shrink-0 text-right t-footnote text-fg-subtle">
        {formatRatio(done, base)}
      </span>
    </div>
  )
}
