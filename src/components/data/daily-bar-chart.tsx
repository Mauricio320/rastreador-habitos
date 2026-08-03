import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import { formatPercent } from '#/lib/format'
import { cn } from '#/lib/utils'

interface DailyBarChartProps {
  /** Porcentaje de cumplimiento de cada día del mes, 0..100. */
  values: Array<number>
  /** Altura del área de barras en píxeles. */
  height?: number
  /** Muestra el porcentaje sobre cada barra, como en la plantilla original. */
  showValues?: boolean
  className?: string
}

/**
 * Las barras verticales de "progreso diario en porcentaje".
 *
 * Deliberadamente sin librería de gráficos: son barras de altura proporcional
 * y con Recharts costarían más de lo que aportan. La alternativa textual va en
 * el tooltip y en la etiqueta accesible de cada barra.
 */
export function DailyBarChart({
  values,
  height = 64,
  showValues = false,
  className,
}: DailyBarChartProps) {
  return (
    <div
      className={cn('flex items-end gap-[3px]', className)}
      style={{ height }}
    >
      {values.map((value, index) => {
        const day = index + 1
        const clamped = Math.min(Math.max(value, 0), 100)

        return (
          <Tooltip key={day}>
            <TooltipTrigger asChild>
              <div
                className="group flex h-full min-w-0 flex-1 cursor-default flex-col justify-end"
                tabIndex={0}
                role="img"
                aria-label={`Día ${day}: ${formatPercent(value, { decimals: 0 })}`}
              >
                {showValues ? (
                  <span className="num mb-1 text-center text-[9px] leading-none text-fg-subtle">
                    {Math.round(clamped)}
                  </span>
                ) : null}
                {/* Extremo superior redondeado. La cápsula completa sólo se
                    lee bien en barras estrechas; aquí son anchas y se vería
                    como un óvalo. */}
                <div
                  className="w-full rounded-t-sm bg-coral transition-[height] duration-700 ease-[var(--ease-spring)] group-hover:bg-coral/75 group-focus-visible:bg-coral/75"
                  style={{
                    height: `${clamped}%`,
                    minHeight: clamped > 0 ? 3 : 2,
                  }}
                />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              Día {day} · {formatPercent(value, { decimals: 0 })}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}
