import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { tanstackStartCookies } from 'better-auth/tanstack-start'

import { prisma } from '#/lib/db'

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  emailAndPassword: {
    enabled: true,
  },
  // tanstackStartCookies debe ser SIEMPRE el último plugin del array:
  // envuelve a los anteriores para poder fijar las cookies de sesión.
  plugins: [tanstackStartCookies()],
})
