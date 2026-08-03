import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

import { AppShell } from '#/components/layout/app-shell'
import { getSession } from '#/lib/auth.functions'

/**
 * Layout de la aplicación autenticada.
 *
 * Todo lo que cuelgue de /app pasa por aquí, así que la comprobación de sesión
 * se hace una sola vez y las rutas hijas pueden dar por hecho que hay usuario.
 */
export const Route = createFileRoute('/app')({
  beforeLoad: async () => {
    const session = await getSession()

    if (!session) {
      throw redirect({ to: '/' })
    }

    return { user: session.user }
  },
  component: AppLayout,
})

function AppLayout() {
  const { user } = Route.useRouteContext()

  return (
    <AppShell userName={user.name}>
      <Outlet />
    </AppShell>
  )
}
