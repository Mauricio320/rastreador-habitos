import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

interface PageHeaderProps {
  /** Etiqueta pequeña sobre el título, al estilo de la plantilla original. */
  kicker?: string
  title: string
  description?: string
  /** Acciones alineadas a la derecha (botones, selectores). */
  actions?: ReactNode
  className?: string
}

/**
 * Encabezado de pantalla con título grande.
 *
 * Es el patrón de vista de primer nivel de iOS: el título ocupa su propia
 * banda, sin línea que lo encierre. La separación con el contenido la marca el
 * espacio en blanco, no un borde — la interfaz cede protagonismo al contenido.
 */
export function PageHeader({
  kicker,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col gap-3 pb-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6',
        className,
      )}
    >
      <div className="min-w-0">
        {kicker ? <p className="kicker mb-1">{kicker}</p> : null}
        <h1 className="t-large-title truncate text-fg">{title}</h1>
        {description ? (
          <p className="mt-1.5 max-w-prose t-subheadline text-fg-muted">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  )
}
