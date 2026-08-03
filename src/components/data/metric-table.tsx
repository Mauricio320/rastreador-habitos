import { cn } from '#/lib/utils'

export interface Metric {
  label: string
  value: string
  /** Resalta la fila, p. ej. el total. */
  emphasis?: boolean
}

interface MetricTableProps {
  /** Cabecera de la columna izquierda. */
  metricLabel?: string
  /** Cabecera de la columna derecha. */
  valueLabel?: string
  rows: Array<Metric>
  className?: string
}

/**
 * El bloque "MÉTRICA / CANTIDAD" del resumen: pares etiqueta-valor en tabla.
 */
export function MetricTable({
  metricLabel = 'Métrica',
  valueLabel = 'Cantidad',
  rows,
  className,
}: MetricTableProps) {
  return (
    <table className={cn('w-full', className)}>
      <thead>
        <tr>
          <th scope="col" className="kicker pb-1.5 text-left">
            {metricLabel}
          </th>
          <th scope="col" className="kicker pb-1.5 text-right">
            {valueLabel}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-b border-line last:border-0">
            <th
              scope="row"
              className={cn(
                'py-2.5 text-left t-subheadline font-normal text-fg-muted',
                row.emphasis && 'font-medium text-fg',
              )}
            >
              {row.label}
            </th>
            <td
              className={cn(
                'num py-2.5 text-right t-subheadline text-fg',
                row.emphasis && 'font-semibold',
              )}
            >
              {row.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
