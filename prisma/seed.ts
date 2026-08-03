import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from '../src/generated/prisma/client.js'
import { getDatabaseUrl } from '../src/database-url.js'

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: getDatabaseUrl() }),
})

async function main() {
  // Sin datos de dominio todavía: los modelos de hábitos llegan en la etapa 2.
  // Las tablas de Better Auth se llenan al registrarse, no se siembran.
  console.log('No hay datos que sembrar en esta etapa.')
}

main()
  .catch((error) => {
    console.error('Error al sembrar la base de datos:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
