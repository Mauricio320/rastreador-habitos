import { EstadoRegistro } from '#/generated/prisma/enums'
import { prisma } from '#/lib/db'
import { diaUTC, fechaUTC, hoyUTC } from '#/lib/date-columns'
import { computeStreaks } from '#/lib/streaks'
import type { Racha } from '#/lib/streaks'
import { completionRate } from '#/lib/format'
import { assertDentroDelLimite } from '#/lib/plan-limits.server'
import type { HabitStatus } from '#/components/data/types'

export type { Racha }

function mapEstado(estado: EstadoRegistro): HabitStatus {
  return estado === EstadoRegistro.CUMPLIDO ? 'cumplido' : 'fallado'
}

/**
 * Consultas de retos, sus registros diarios y sus actualizaciones mensuales.
 *
 * Solo-servidor: recibe siempre el `userId` de la sesión ya resuelta y
 * comprueba la pertenencia antes de mutar. Lo que se expone al cliente está
 * en challenges.functions.ts.
 *
 * Un reto es, en esencia, un hábito acotado a un rango de fechas propio
 * (fechaInicio/fechaFin) en vez de indefinido: por eso reutiliza el mismo
 * enum EstadoRegistro y el mismo cálculo de racha (src/lib/streaks.ts) que
 * los hábitos, con su propia tabla de registros.
 */

const UN_DIA_MS = 24 * 60 * 60 * 1000

async function requireOwnReto(userId: string, retoId: string) {
  const reto = await prisma.reto.findFirst({
    where: { id: retoId, userId },
    select: { id: true },
  })

  if (!reto) {
    throw new Error('Reto no encontrado')
  }
}

/** Además de la pertenencia, confirma que `fecha` cae dentro del rango del reto. */
async function requireDiaDentroDelReto(
  userId: string,
  retoId: string,
  fecha: Date,
) {
  const reto = await prisma.reto.findFirst({
    where: { id: retoId, userId },
    select: { fechaInicio: true, fechaFin: true },
  })

  if (!reto) {
    throw new Error('Reto no encontrado')
  }

  const dia = diaUTC(fecha)
  if (dia < diaUTC(reto.fechaInicio) || dia > diaUTC(reto.fechaFin)) {
    throw new Error('Ese día está fuera del rango del reto')
  }
}

interface FechaTriple {
  anio: number
  mes: number
  dia: number
}

export function listarRetos(userId: string) {
  return prisma.reto.findMany({
    where: { userId },
    orderBy: { orden: 'asc' },
  })
}

export async function crearReto(
  userId: string,
  data: {
    nombre: string
    descripcion?: string | null
    fechaInicio: FechaTriple
    fechaFin: FechaTriple
    meta?: number | null
  },
) {
  // Reto no tiene campo `activo` (se elimina de verdad, no se archiva), así
  // que el cupo del plan Free se mide contra el total de retos del usuario.
  await assertDentroDelLimite(userId, 'retos', () =>
    prisma.reto.count({ where: { userId } }),
  )

  const total = await prisma.reto.count({ where: { userId } })

  return prisma.reto.create({
    data: {
      userId,
      nombre: data.nombre,
      descripcion: data.descripcion ?? null,
      fechaInicio: fechaUTC(
        data.fechaInicio.anio,
        data.fechaInicio.mes,
        data.fechaInicio.dia,
      ),
      fechaFin: fechaUTC(
        data.fechaFin.anio,
        data.fechaFin.mes,
        data.fechaFin.dia,
      ),
      meta: data.meta ?? null,
      orden: total,
    },
  })
}

export async function actualizarReto(
  userId: string,
  data: {
    id: string
    nombre?: string
    descripcion?: string | null
    fechaInicio?: FechaTriple
    fechaFin?: FechaTriple
    meta?: number | null
  },
) {
  const { id, fechaInicio, fechaFin, ...cambios } = data

  const { count } = await prisma.reto.updateMany({
    where: { id, userId },
    data: {
      ...cambios,
      ...(fechaInicio && {
        fechaInicio: fechaUTC(
          fechaInicio.anio,
          fechaInicio.mes,
          fechaInicio.dia,
        ),
      }),
      ...(fechaFin && {
        fechaFin: fechaUTC(fechaFin.anio, fechaFin.mes, fechaFin.dia),
      }),
    },
  })

  if (count === 0) {
    throw new Error('Reto no encontrado')
  }

  return prisma.reto.findFirstOrThrow({ where: { id, userId } })
}

export async function eliminarReto(userId: string, id: string) {
  const { count } = await prisma.reto.deleteMany({ where: { id, userId } })

  if (count === 0) {
    throw new Error('Reto no encontrado')
  }
}

/** Reordena en bloque: `ids` trae el orden final completo del usuario. */
export async function reordenarRetos(userId: string, ids: Array<string>) {
  await prisma.$transaction(
    ids.map((id, orden) =>
      prisma.reto.updateMany({ where: { id, userId }, data: { orden } }),
    ),
  )
}

export async function marcarRegistroReto(
  userId: string,
  data: FechaTriple & { retoId: string; estado: 'cumplido' | 'fallado' },
) {
  const fecha = fechaUTC(data.anio, data.mes, data.dia)
  await requireDiaDentroDelReto(userId, data.retoId, fecha)

  const estado =
    data.estado === 'cumplido'
      ? EstadoRegistro.CUMPLIDO
      : EstadoRegistro.FALLADO

  return prisma.registroReto.upsert({
    where: { retoId_fecha: { retoId: data.retoId, fecha } },
    create: { retoId: data.retoId, fecha, estado },
    update: { estado },
  })
}

export async function desmarcarRegistroReto(
  userId: string,
  data: FechaTriple & { retoId: string },
) {
  await requireOwnReto(userId, data.retoId)

  await prisma.registroReto.deleteMany({
    where: {
      retoId: data.retoId,
      fecha: fechaUTC(data.anio, data.mes, data.dia),
    },
  })
}

export async function calcularRachaReto(
  userId: string,
  retoId: string,
): Promise<Racha> {
  const registros = await prisma.registroReto.findMany({
    where: { retoId, reto: { userId }, estado: EstadoRegistro.CUMPLIDO },
    select: { fecha: true },
  })

  return computeStreaks(registros.map((r) => diaUTC(r.fecha)))
}

export type EstadoReto = 'proximo' | 'vigente' | 'finalizado'

export interface RetoResumen {
  id: string
  nombre: string
  descripcion: string | null
  fechaInicio: Date
  fechaFin: Date
  meta: number | null
  estado: EstadoReto
  /** Días transcurridos y con posibilidad de marcarse (nunca más que la duración total). */
  diasTranscurridos: number
  duracionTotal: number
  diasCumplidos: number
  porcentaje: number
  racha: Racha
  /** Estado de hoy: 'futuro' cuando el reto no está vigente (aún no empieza o ya terminó). */
  estadoHoy: HabitStatus
}

/** Todo lo que necesita el listado de retos, en una sola llamada. */
export async function obtenerResumenRetos(
  userId: string,
): Promise<Array<RetoResumen>> {
  const retos = await listarRetos(userId)
  const hoy = hoyUTC()

  return Promise.all(
    retos.map(async (reto) => {
      const inicio = diaUTC(reto.fechaInicio)
      const fin = diaUTC(reto.fechaFin)
      const duracionTotal = Math.round((fin - inicio) / UN_DIA_MS) + 1

      const estado: EstadoReto =
        hoy < inicio ? 'proximo' : hoy > fin ? 'finalizado' : 'vigente'

      const diasTranscurridos = Math.min(
        Math.max(0, Math.round((Math.min(hoy, fin) - inicio) / UN_DIA_MS) + 1),
        duracionTotal,
      )

      const diasCumplidos = await prisma.registroReto.count({
        where: { retoId: reto.id, estado: EstadoRegistro.CUMPLIDO },
      })

      const racha = await calcularRachaReto(userId, reto.id)

      let estadoHoy: HabitStatus = 'futuro'
      if (estado === 'vigente') {
        const registroHoy = await prisma.registroReto.findUnique({
          where: { retoId_fecha: { retoId: reto.id, fecha: new Date(hoy) } },
        })
        estadoHoy = registroHoy ? mapEstado(registroHoy.estado) : 'vacio'
      }

      return {
        id: reto.id,
        nombre: reto.nombre,
        descripcion: reto.descripcion,
        fechaInicio: reto.fechaInicio,
        fechaFin: reto.fechaFin,
        meta: reto.meta,
        estado,
        diasTranscurridos,
        duracionTotal,
        diasCumplidos,
        porcentaje: completionRate(diasCumplidos, reto.meta ?? duracionTotal),
        racha,
        estadoHoy,
      }
    }),
  )
}

export async function listarActualizaciones(userId: string, retoId: string) {
  await requireOwnReto(userId, retoId)

  return prisma.actualizacionReto.findMany({
    where: { retoId },
    orderBy: [{ anio: 'asc' }, { mes: 'asc' }],
  })
}

export async function guardarActualizacion(
  userId: string,
  data: { retoId: string; anio: number; mes: number; contenido: string },
) {
  await requireOwnReto(userId, data.retoId)

  return prisma.actualizacionReto.upsert({
    where: {
      retoId_anio_mes: { retoId: data.retoId, anio: data.anio, mes: data.mes },
    },
    create: data,
    update: { contenido: data.contenido },
  })
}
