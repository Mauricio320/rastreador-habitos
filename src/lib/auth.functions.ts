import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'

import { auth } from '#/lib/auth'

/** Devuelve la sesión activa, o null si no hay ninguna. */
export const getSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    return auth.api.getSession({ headers: getRequestHeaders() })
  },
)

/** Igual que getSession, pero falla si no hay sesión. Para rutas protegidas. */
export const ensureSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({ headers: getRequestHeaders() })

    if (!session) {
      throw new Error('No autorizado')
    }

    return session
  },
)
