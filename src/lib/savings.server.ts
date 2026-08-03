import { prisma } from '#/lib/db'
import { diaUTC, fechaUTC, hoyUTC } from '#/lib/date-columns'
import { completionRate } from '#/lib/format'
import { assertDentroDelLimite } from '#/lib/plan-limits.server'

/**
 * Consultas de metas de ahorro y sus aportes.
 *
 * Solo-servidor: recibe siempre el `userId` de la sesión ya resuelta y
 * comprueba la pertenencia antes de mutar. Lo que se expone al cliente está
 * en savings.functions.ts.
 *
 * A diferencia de Reto (que sí se elimina, porque tiene un fin natural), una
 * meta de ahorro es abierta como un Hábito: se archiva (`activo=false`) para
 * conservar el historial de aportes, no se borra de verdad.
 */

interface FechaTriple {
  anio: number
  mes: number
  dia: number
}

async function requireOwnMeta(userId: string, metaAhorroId: string) {
  const meta = await prisma.metaAhorro.findFirst({
    where: { id: metaAhorroId, userId },
    select: { id: true },
  })

  if (!meta) {
    throw new Error('Meta de ahorro no encontrada')
  }
}

export function listarMetas(userId: string, { incluirInactivas = false } = {}) {
  return prisma.metaAhorro.findMany({
    where: { userId, ...(incluirInactivas ? {} : { activo: true }) },
    orderBy: { orden: 'asc' },
  })
}

export async function crearMeta(
  userId: string,
  data: {
    nombre: string
    descripcion?: string | null
    montoMeta: number
    fechaObjetivo?: FechaTriple | null
  },
) {
  await assertDentroDelLimite(userId, 'metasAhorro', () =>
    prisma.metaAhorro.count({ where: { userId, activo: true } }),
  )

  const total = await prisma.metaAhorro.count({ where: { userId } })

  return prisma.metaAhorro.create({
    data: {
      userId,
      nombre: data.nombre,
      descripcion: data.descripcion ?? null,
      montoMeta: data.montoMeta,
      fechaObjetivo: data.fechaObjetivo
        ? fechaUTC(
            data.fechaObjetivo.anio,
            data.fechaObjetivo.mes,
            data.fechaObjetivo.dia,
          )
        : null,
      orden: total,
    },
  })
}

export async function actualizarMeta(
  userId: string,
  data: {
    id: string
    nombre?: string
    descripcion?: string | null
    montoMeta?: number
    fechaObjetivo?: FechaTriple | null
    activo?: boolean
  },
) {
  const { id, fechaObjetivo, ...cambios } = data

  const { count } = await prisma.metaAhorro.updateMany({
    where: { id, userId },
    data: {
      ...cambios,
      ...(fechaObjetivo !== undefined && {
        fechaObjetivo: fechaObjetivo
          ? fechaUTC(fechaObjetivo.anio, fechaObjetivo.mes, fechaObjetivo.dia)
          : null,
      }),
    },
  })

  if (count === 0) {
    throw new Error('Meta de ahorro no encontrada')
  }

  return prisma.metaAhorro.findFirstOrThrow({ where: { id, userId } })
}

/** Reordena en bloque: `ids` trae el orden final completo del usuario. */
export async function reordenarMetas(userId: string, ids: Array<string>) {
  await prisma.$transaction(
    ids.map((id, orden) =>
      prisma.metaAhorro.updateMany({ where: { id, userId }, data: { orden } }),
    ),
  )
}

export async function crearAporte(
  userId: string,
  data: FechaTriple & {
    metaAhorroId: string
    monto: number
    nota?: string | null
  },
) {
  await requireOwnMeta(userId, data.metaAhorroId)

  return prisma.aporteAhorro.create({
    data: {
      metaAhorroId: data.metaAhorroId,
      fecha: fechaUTC(data.anio, data.mes, data.dia),
      monto: data.monto,
      nota: data.nota ?? null,
    },
  })
}

export async function eliminarAporte(userId: string, id: string) {
  const { count } = await prisma.aporteAhorro.deleteMany({
    where: { id, metaAhorro: { userId } },
  })

  if (count === 0) {
    throw new Error('Aporte no encontrado')
  }
}

export async function listarAportes(userId: string, metaAhorroId: string) {
  await requireOwnMeta(userId, metaAhorroId)

  return prisma.aporteAhorro.findMany({
    where: { metaAhorroId },
    orderBy: { fecha: 'desc' },
  })
}

export type EstadoMeta = 'en_progreso' | 'cumplida' | 'vencida'

export interface MetaResumen {
  id: string
  nombre: string
  descripcion: string | null
  montoMeta: number
  montoAhorrado: number
  porcentaje: number
  fechaObjetivo: Date | null
  estado: EstadoMeta
  activo: boolean
}

/** Todo lo que necesita el listado de metas, en una sola llamada. */
export async function obtenerResumenMetas(
  userId: string,
): Promise<Array<MetaResumen>> {
  const metas = await listarMetas(userId)
  const hoy = hoyUTC()

  return Promise.all(
    metas.map(async (meta) => {
      const agregado = await prisma.aporteAhorro.aggregate({
        where: { metaAhorroId: meta.id },
        _sum: { monto: true },
      })
      const montoAhorrado = agregado._sum.monto ?? 0

      const cumplida = montoAhorrado >= meta.montoMeta
      const vencida =
        !cumplida &&
        meta.fechaObjetivo !== null &&
        diaUTC(meta.fechaObjetivo) < hoy
      const estado: EstadoMeta = cumplida
        ? 'cumplida'
        : vencida
          ? 'vencida'
          : 'en_progreso'

      return {
        id: meta.id,
        nombre: meta.nombre,
        descripcion: meta.descripcion,
        montoMeta: meta.montoMeta,
        montoAhorrado,
        porcentaje: completionRate(montoAhorrado, meta.montoMeta),
        fechaObjetivo: meta.fechaObjetivo,
        estado,
        activo: meta.activo,
      }
    }),
  )
}
