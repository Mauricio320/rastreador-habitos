import { useId } from 'react'

import { Checkbox } from '#/components/ui/checkbox'
import { cn } from '#/lib/utils'

export interface ChecklistItem {
  id: string
  label: string
  done: boolean
}

interface ChecklistCardProps {
  items: Array<ChecklistItem>
  onToggle?: (id: string) => void
  /** Filas vacías que se dibujan al final, como en la plantilla original. */
  placeholderRows?: number
  className?: string
}

/**
 * Lista de objetivos con casilla y tachado al completar.
 *
 * Se usa igual para "Objetivos del mes en curso", para los retos y para los
 * pendientes de cualquier otro módulo.
 */
export function ChecklistCard({
  items,
  onToggle,
  placeholderRows = 0,
  className,
}: ChecklistCardProps) {
  const baseId = useId()

  return (
    <ul className={cn('flex flex-col gap-0.5', className)}>
      {items.map((item) => {
        const id = `${baseId}-${item.id}`

        return (
          <li
            key={item.id}
            // Fila de 44 pt: es el objetivo táctil mínimo, y aquí toda la fila
            // es zona de toque porque la etiqueta activa la casilla.
            className="flex min-h-11 items-center gap-3 rounded-md px-1.5 transition-colors duration-150 hover:bg-fill-4"
          >
            <Checkbox
              id={id}
              checked={item.done}
              onCheckedChange={onToggle ? () => onToggle(item.id) : undefined}
              disabled={!onToggle}
            />
            <label
              htmlFor={id}
              className={cn(
                'min-w-0 flex-1 cursor-pointer truncate t-body text-fg',
                item.done && 'text-fg-muted line-through',
              )}
            >
              {item.label}
            </label>
          </li>
        )
      })}

      {Array.from({ length: placeholderRows }, (_, i) => (
        <li
          key={`vacio-${i}`}
          aria-hidden="true"
          className="flex min-h-11 items-center gap-3 px-1.5"
        >
          <span className="size-[22px] shrink-0 rounded-full border border-line-strong" />
          <span className="h-px flex-1 bg-line" />
        </li>
      ))}
    </ul>
  )
}
