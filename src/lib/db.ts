import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from '#/generated/prisma/client'
import { getDatabaseUrl } from '#/database-url'

/**
 * Cliente de Prisma, único punto de acceso a la base de datos.
 *
 * Se guarda en globalThis porque el recargado en caliente de Vite reevalúa
 * este módulo en cada cambio y, sin el singleton, cada recarga abriría un
 * pool nuevo contra Neon hasta agotar las conexiones.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createClient() {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: getDatabaseUrl() }),
  })
}

export const prisma = globalForPrisma.prisma ?? createClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
