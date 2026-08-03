import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'

interface PublicHeaderProps {
  /** Sesión activa: cambia el CTA de la derecha entre "Iniciar sesión" e "Ir a la app". */
  conSesion: boolean
}

/**
 * Cabecera de las páginas públicas (landing, precios, inicio de sesión,
 * registro). Se extrajo de la landing al construir /precios: la misma marca
 * y navegación aparecían ya en dos rutas, camino a divergir en una tercera.
 */
export function PublicHeader({ conSesion }: PublicHeaderProps) {
  return (
    <header className="material sticky top-0 z-10 border-b border-line">
      <div className="mx-auto flex h-11 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 t-subheadline font-semibold text-fg"
        >
          <span
            aria-hidden="true"
            className="grid size-6 place-content-center rounded-sm bg-teal text-on-accent"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-3.5"
              fill="none"
              strokeWidth="3"
            >
              <path
                d="M5 13l4 4L19 7"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          {/* En móvil solo queda la marca gráfica, igual que el `compact` de
              AppShell: con el texto, la cabecera no baja de ~468 px y desborda
              la pantalla. */}
          <span className="hidden sm:inline">
            Rastreador
            <span className="font-normal text-fg-muted"> de Hábitos</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <Button size="sm" variant="ghost" asChild>
            <Link to="/precios">Precios</Link>
          </Button>
          {/* Enlace de catálogo: el primero que se cede cuando falta ancho. */}
          <Button
            size="sm"
            variant="ghost"
            className="hidden sm:inline-flex"
            asChild
          >
            <Link to="/design-system">Design System</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild>
            <Link to={conSesion ? '/app/habitos' : '/iniciar-sesion'}>
              {conSesion ? 'Ir a la app' : 'Iniciar sesión'}
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}
