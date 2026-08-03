import { prisma } from '#/lib/db'
import { FREE_LIMIT, MENSAJE_LIMITE } from '#/lib/plan-limits'
import type { EntidadDePlan } from '#/lib/plan-limits'

/**
 * Lanza si el usuario está en el plan Free y ya alcanzó el cupo de
 * `entidad`. Los `crear*` de cada dominio la llaman antes de escribir en la
 * base — nunca después, para no crear la fila y tener que deshacerla.
 */
export async function assertDentroDelLimite(
  userId: string,
  entidad: EntidadDePlan,
  contarActivos: () => Promise<number>,
) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { plan: true },
  })

  if (user.plan === 'PRO') return

  const actuales = await contarActivos()
  if (actuales >= FREE_LIMIT) {
    throw new Error(MENSAJE_LIMITE[entidad])
  }
}
