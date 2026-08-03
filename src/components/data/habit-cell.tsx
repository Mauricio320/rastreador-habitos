import { CheckIcon, XIcon } from 'lucide-react'

import type { HabitStatus } from './types'
import { accentBorderDim, accentRing } from '#/lib/accents'
import type { Accent } from '#/lib/accents'
import { cn } from '#/lib/utils'

interface HabitCellProps extends Omit<
  React.ComponentProps<'button'>,
  'onToggle' | 'children'
> {
  status: HabitStatus
  /** Color de la semana a la que pertenece la celda. */
  accent?: Accent
  /** Resalta la celda del día en curso. */
  isToday?: boolean
  /**
   * Etiqueta accesible completa, p. ej.
   * "Ir al gimnasio, miércoles 15 de julio, cumplido".
   */
  label: string
  onToggle?: () => void
  className?: string
}

/**
 * La celda de un día para un hábito.
 *
 * Círculo en lugar de casilla: es la forma que usan los controles de selección
 * de iOS y, en una matriz de 31 columnas, distingue el estado de un vistazo.
 * El color nunca es el único indicador: cumplido lleva un check y fallado una
 * cruz, de modo que el estado se distingue sin percibir el color.
 */
export function HabitCell({
  status,
  accent = 'teal',
  isToday = false,
  label,
  onToggle,
  className,
  ...rest
}: HabitCellProps) {
  const disabled = status === 'futuro'

  return (
    <button
      {...rest}
      type="button"
      role="checkbox"
      aria-checked={status === 'cumplido'}
      aria-label={label}
      disabled={disabled || !onToggle}
      onClick={onToggle}
      data-status={status}
      className={cn(
        'grid size-6 shrink-0 place-content-center rounded-full border',
        'transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-spring)]',
        'outline-none focus-visible:outline-3 focus-visible:outline-offset-2',
        accentRing[accent],
        onToggle && !disabled
          ? 'cursor-pointer active:scale-90'
          : 'cursor-default',
        status === 'vacio' && cn('bg-transparent', accentBorderDim[accent]),
        // Cumplido va con relleno sólido de tinte, como un control activado.
        status === 'cumplido' && 'border-teal bg-teal text-on-accent',
        status === 'fallado' && 'border-danger/50 bg-danger-dim text-danger',
        status === 'futuro' && 'border-line bg-transparent opacity-40',
        isToday && 'ring-2 ring-fg/50 ring-offset-2 ring-offset-bg',
        className,
      )}
    >
      {status === 'cumplido' && (
        <CheckIcon className="size-3.5" strokeWidth={3} aria-hidden="true" />
      )}
      {status === 'fallado' && (
        <XIcon className="size-3.5" strokeWidth={3} aria-hidden="true" />
      )}
    </button>
  )
}
