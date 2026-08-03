import { formatPercent } from '#/lib/format'
import { cn } from '#/lib/utils'

interface ProgressRingProps {
  /** Porcentaje 0..100. Valores por encima de 100 se dibujan llenos. */
  value: number
  /** Texto grande del centro. Si se omite, se muestra el porcentaje. */
  label?: string
  /** Texto pequeño bajo el valor. */
  caption?: string
  size?: number
  thickness?: number
  className?: string
}

/**
 * El anillo de progreso de la plantilla original, resuelto como los anillos de
 * actividad de Apple: trazo grueso de extremos redondeados sobre una pista del
 * mismo color atenuado, y el valor en el centro sin nada que lo rodee.
 *
 * SVG propio en lugar de una librería de gráficos: es un único arco y así no
 * arrastramos Recharts a cada tarjeta de resumen.
 */
export function ProgressRing({
  value,
  label,
  caption,
  size = 160,
  thickness = 14,
  className,
}: ProgressRingProps) {
  const clamped = Math.min(Math.max(value, 0), 100)
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  const dash = (clamped / 100) * circumference

  return (
    <div
      className={cn('relative inline-grid place-content-center', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${formatPercent(value)} completado`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--ds-teal)"
          strokeOpacity={0.16}
          strokeWidth={thickness}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--ds-teal)"
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          className="transition-[stroke-dasharray] duration-700 ease-[var(--ease-spring)]"
        />
      </svg>

      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="num t-title-1 text-fg">
          {label ?? formatPercent(value)}
        </span>
        {caption ? (
          <span className="mt-0.5 t-footnote text-fg-muted">{caption}</span>
        ) : null}
      </div>
    </div>
  )
}
