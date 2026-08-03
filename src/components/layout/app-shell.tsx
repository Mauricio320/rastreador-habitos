import type { ReactNode } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { CreditCardIcon, LogOutIcon } from 'lucide-react'

import { SidebarNav } from './sidebar-nav'
import { TabBar } from './tab-bar'
import { Avatar, AvatarFallback } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { authClient } from '#/lib/auth-client'
import { cn } from '#/lib/utils'

interface AppShellProps {
  children: ReactNode
  /** Controles del encabezado: selector de mes, acciones rápidas. */
  toolbar?: ReactNode
  userName?: string
}

/**
 * Estructura de la aplicación autenticada.
 *
 * Sigue el reparto de navegación de la HIG: los módulos son destinos de primer
 * nivel, así que en pantallas pequeñas viven en una barra de pestañas inferior
 * —siempre visible, sin gestos que descubrir— y en escritorio se despliegan en
 * una barra lateral. Nunca las dos a la vez.
 */
export function AppShell({ children, toolbar, userName }: AppShellProps) {
  return (
    <div className="min-h-screen bg-bg">
      {/* Barra lateral — solo escritorio */}
      <aside className="material-thin fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-line lg:flex">
        <BrandMark className="h-11 px-4" />
        <div className="flex-1 overflow-y-auto pb-4">
          <SidebarNav />
        </div>
      </aside>

      <div className="lg:pl-64">
        <Topbar userName={userName} toolbar={toolbar} />
        {/* El relleno inferior deja libre la barra de pestañas en móvil. */}
        <main className="mx-auto w-full max-w-7xl px-4 pt-4 pb-28 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>

      <TabBar />
    </div>
  )
}

/**
 * Barra de navegación de 44 pt sobre material translúcido: el contenido se ve
 * pasar por debajo al desplazarse, que es lo que comunica que la barra flota
 * por encima y no forma parte de la página.
 */
function Topbar({
  userName,
  toolbar,
}: {
  userName?: string
  toolbar?: ReactNode
}) {
  const navigate = useNavigate()

  async function cerrarSesion() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          void navigate({ to: '/' })
        },
      },
    })
  }

  return (
    <header className="material sticky top-0 z-10 flex h-11 items-center gap-3 border-b border-line px-4 sm:px-6 lg:px-8">
      <div className="lg:hidden">
        <BrandMark compact />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {toolbar}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Cuenta"
              className="cursor-pointer rounded-full outline-none focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-offset-2"
            >
              <Avatar className="size-7">
                <AvatarFallback className="bg-fill-3 t-caption-1 font-medium text-fg-muted">
                  {initialsOf(userName)}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {userName ? (
              <DropdownMenuLabel>{userName}</DropdownMenuLabel>
            ) : null}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/app/facturacion">
                <CreditCardIcon />
                Facturación
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void cerrarSesion()}>
              <LogOutIcon />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

function BrandMark({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  return (
    <Link
      to="/"
      className={cn('flex items-center gap-2', className)}
      aria-label="Rastreador de Hábitos, ir al inicio"
    >
      <span
        aria-hidden="true"
        className="grid size-6 shrink-0 place-content-center rounded-sm bg-teal text-on-accent"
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
      {!compact && (
        <span className="t-subheadline font-semibold text-fg">
          Rastreador
          <span className="font-normal text-fg-muted"> de Hábitos</span>
        </span>
      )}
    </Link>
  )
}

function initialsOf(name?: string): string {
  if (!name) return '··'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}
