import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '#/lib/utils'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  /** Acción principal: normalmente el botón que crea el primer registro. */
  action?: ReactNode
  className?: string
}

/**
 * Estado vacío común a todos los módulos.
 *
 * Sigue el patrón de las vistas sin contenido de iOS: icono grande y atenuado,
 * título, una frase que explica qué aparecerá aquí y la acción que lo provoca.
 * Sin caja ni borde discontinuo — el vacío no necesita marco.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4 px-6 py-16 text-center',
        className,
      )}
    >
      {Icon ? (
        <Icon
          className="size-12 text-fg-subtle"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ) : null}
      <div>
        <p className="t-title-3 text-fg">{title}</p>
        {description ? (
          <p className="mx-auto mt-1.5 max-w-sm t-subheadline text-fg-muted">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  )
}
