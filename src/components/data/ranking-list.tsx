import { formatPercent } from '#/lib/format'
import { cn } from '#/lib/utils'

export interface RankingEntry {
  id: string
  label: string
  /** Porcentaje 0..100. Puede superar 100 si se batió la meta. */
  value: number
}

interface RankingListProps {
  entries: Array<RankingEntry>
  /** Corta la lista en las N primeras posiciones. */
  limit?: number
  /** Nota al pie, como la de la plantilla original. */
  footnote?: string
  className?: string
}

/**
 * "Top 10 de los hábitos más consistentes": posición, nombre, barra de fondo
 * y porcentaje.
 */
export function RankingList({
  entries,
  limit = 10,
  footnote,
  className,
}: RankingListProps) {
  const ranked = [...entries].sort((a, b) => b.value - a.value).slice(0, limit)

  return (
    <div className={className}>
      <ol className="flex flex-col">
        {ranked.map((entry, index) => (
          <li
            key={entry.id}
            // Fila de 44 pt con separador que arranca tras la posición, como
            // las listas del sistema: el hairline nunca cruza el índice.
            className="relative flex min-h-11 items-center gap-3 border-b border-line py-1.5 last:border-0"
          >
            {/* Barra de fondo proporcional al valor. Muy tenue a propósito:
                es una pista de lectura, no un relleno con peso propio. */}
            <span
              aria-hidden="true"
              className="absolute inset-y-1 left-0 rounded-sm bg-teal/8"
              style={{ width: `${Math.min(entry.value, 100)}%` }}
            />
            <span className="num relative w-5 shrink-0 text-right t-footnote text-fg-subtle">
              {index + 1}
            </span>
            <span className="relative min-w-0 flex-1 truncate t-subheadline text-fg">
              {entry.label}
            </span>
            <span className="num relative shrink-0 t-subheadline font-medium text-primary">
              {formatPercent(entry.value, { decimals: 2 })}
            </span>
          </li>
        ))}
      </ol>

      {footnote ? (
        <p className={cn('mt-3 t-footnote text-fg-subtle')}>{footnote}</p>
      ) : null}
    </div>
  )
}
