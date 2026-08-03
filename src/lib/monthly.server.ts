import { prisma } from '#/lib/db'

/**
 * Consultas de objetivos del mes y de la nota mensual.
 *
 * Solo-servidor: recibe siempre el `userId` de la sesión ya resuelta y
 * comprueba la pertenencia antes de mutar. Lo que se expone al cliente está
 * en monthly.functions.ts.
 */

export function listarObjetivos(userId: string, anio: number, mes: number) {
  return prisma.objetivo.findMany({
    where: { userId, anio, mes },
    orderBy: { creadoEn: 'asc' },
  })
}

export function crearObjetivo(
  userId: string,
  data: { anio: number; mes: number; etiqueta: string },
) {
  return prisma.objetivo.create({ data: { ...data, userId } })
}

export async function actualizarObjetivo(
  userId: string,
  data: { id: string; etiqueta: string },
) {
  const { count } = await prisma.objetivo.updateMany({
    where: { id: data.id, userId },
    data: { etiqueta: data.etiqueta },
  })

  if (count === 0) {
    throw new Error('Objetivo no encontrado')
  }

  return prisma.objetivo.findFirstOrThrow({ where: { id: data.id, userId } })
}

/** Invierte cumplido/pendiente. No recibe el valor final: lo decide el servidor. */
export async function alternarObjetivo(userId: string, id: string) {
  const objetivo = await prisma.objetivo.findFirst({ where: { id, userId } })

  if (!objetivo) {
    throw new Error('Objetivo no encontrado')
  }

  return prisma.objetivo.update({
    where: { id },
    data: { cumplido: !objetivo.cumplido },
  })
}

export async function eliminarObjetivo(userId: string, id: string) {
  const { count } = await prisma.objetivo.deleteMany({ where: { id, userId } })

  if (count === 0) {
    throw new Error('Objetivo no encontrado')
  }
}

export async function obtenerNota(
  userId: string,
  anio: number,
  mes: number,
): Promise<string> {
  const nota = await prisma.notaMensual.findUnique({
    where: { userId_anio_mes: { userId, anio, mes } },
    select: { contenido: true },
  })

  return nota?.contenido ?? ''
}

export function guardarNota(
  userId: string,
  data: { anio: number; mes: number; contenido: string },
) {
  return prisma.notaMensual.upsert({
    where: { userId_anio_mes: { userId, anio: data.anio, mes: data.mes } },
    create: { ...data, userId },
    update: { contenido: data.contenido },
  })
}
