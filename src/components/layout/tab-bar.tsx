import { Link } from '@tanstack/react-router'

import { MODULES } from '#/lib/navigation'
import { cn } from '#/lib/utils'

/**
 * Barra de pestañas inferior — solo móvil y tableta.
 *
 * Los cinco módulos son destinos de primer nivel entre pares, no una jerarquía:
 * la HIG pide pestañas para eso, no un cajón lateral. Cinco es justo el máximo
 * que admite la guía, así que un sexto módulo obligaría a agrupar.
 *
 * Las pestañas de módulos aún no construidos se muestran atenuadas pero nunca
 * se ocultan: la barra debe enseñar siempre el mapa completo de la aplicación.
 */
export function TabBar() {
  return (
    <nav
      aria-label="Módulos"
      className="material fixed inset-x-0 bottom-0 z-20 border-t border-line lg:hidden"
      // Deja libre el indicador de inicio en los dispositivos sin botón.
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="flex items-stretch">
        {MODULES.map((module) => {
          const Icon = module.icon

          return (
            // `min-w-0` es lo que permite que la pestaña baje de su ancho
            // mínimo de contenido: sin él, «Entrenamientos» impone su ancho
            // completo, las cinco pestañas desbordan la barra y las etiquetas
            // se solapan en pantallas estrechas.
            <li key={module.id} className="min-w-0 flex-1">
              {module.available ? (
                <Link
                  to={module.to}
                  // TanStack Router marca el enlace activo con data-status.
                  className={cn(
                    'flex h-12 flex-col items-center justify-center gap-0.5 text-fg-muted',
                    'transition-colors duration-150',
                    'data-[status=active]:text-primary',
                  )}
                >
                  <Icon
                    className="size-6"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span className="w-full truncate px-1 text-center t-caption-2 font-medium">
                    {module.label}
                  </span>
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  title="Disponible próximamente"
                  className="flex h-12 flex-col items-center justify-center gap-0.5 text-fg-subtle"
                >
                  <Icon
                    className="size-6"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span className="w-full truncate px-1 text-center t-caption-2">
                    {module.label}
                  </span>
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
