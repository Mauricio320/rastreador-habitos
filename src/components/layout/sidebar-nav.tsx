import { Link } from '@tanstack/react-router'

import { MODULES } from '#/lib/navigation'
import { cn } from '#/lib/utils'

interface SidebarNavProps {
  /** Se invoca al elegir un módulo, por si el contenedor necesita cerrarse. */
  onNavigate?: () => void
}

/**
 * Navegación lateral de escritorio, resuelta como la barra lateral de iPadOS:
 * filas de 44 pt con selección en píldora de tinte tenue, sin bordes ni
 * separadores. La sangría del icono se mantiene en todos los estados para que
 * las etiquetas queden alineadas.
 */
export function SidebarNav({ onNavigate }: SidebarNavProps) {
  return (
    <nav aria-label="Módulos" className="flex flex-col gap-0.5 px-2">
      <p className="kicker px-3 pt-3 pb-1.5">Módulos</p>

      {MODULES.map((module) => {
        const Icon = module.icon

        if (!module.available) {
          return (
            <span
              key={module.id}
              aria-disabled="true"
              title="Disponible próximamente"
              className="flex h-9 cursor-not-allowed items-center gap-3 rounded-md px-3 t-subheadline text-fg-subtle"
            >
              <Icon
                className="size-5 shrink-0"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span className="truncate">{module.label}</span>
              <span className="ml-auto shrink-0 t-caption-2 text-fg-subtle">
                Pronto
              </span>
            </span>
          )
        }

        return (
          <Link
            key={module.id}
            to={module.to}
            onClick={onNavigate}
            // TanStack Router marca el enlace activo con data-status="active".
            className={cn(
              'flex h-9 items-center gap-3 rounded-md px-3 t-subheadline text-fg-muted',
              'transition-colors duration-150',
              'hover:bg-fill-4 hover:text-fg',
              'data-[status=active]:bg-teal-dim data-[status=active]:font-medium data-[status=active]:text-primary',
            )}
          >
            <Icon
              className="size-5 shrink-0"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span className="truncate">{module.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
