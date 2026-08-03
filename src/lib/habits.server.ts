import { EstadoRegistro } from '#/generated/prisma/enums'
import { prisma } from '#/lib/db'
import { daysInMonth } from '#/lib/format'
import { diaUTC, fechaUTC, hoyUTC } from '#/lib/date-columns'
import { computeStreaks } from '#/lib/streaks'
import type { Racha } from '#/lib/streaks'
import { assertDentroDelLimite } from '#/lib/plan-limits.server'
import type { HabitRow, HabitStatus } from '#/components/data/types'

export type { Racha }

/**
 * Consultas de hábitos y registros.
 *
 * Solo-servidor: recibe siempre el `userId` de la sesión ya resuelta (nunca
 * confía en un userId que venga del cliente) y comprueba la pertenencia antes
 * de mutar. Las funciones que exponen esto al cliente están en
 * habits.functions.ts.
 */

function mapEstado(estado: EstadoRegistro): HabitStatus {
  return estado === EstadoRegistro.CUMPLIDO ? 'cumplido' : 'fallado'
}

function toEstado(status: 'cumplido' | 'fallado'): EstadoRegistro {
  return status === 'cumplido'
    ? EstadoRegistro.CUMPLIDO
    : EstadoRegistro.FALLADO
}

async function requireOwnHabito(userId: string, habitoId: string) {
  const habito = await prisma.habito.findFirst({
    where: { id: habitoId, userId },
    select: { id: true },
  })

  if (!habito) {
    throw new Error('Hábito no encontrado')
  }
}

export function listarHabitos(
  userId: string,
  { incluirInactivos = false } = {},
) {
  return prisma.habito.findMany({
    where: { userId, ...(incluirInactivos ? {} : { activo: true }) },
    orderBy: { orden: 'asc' },
  })
}

export async function crearHabito(
  userId: string,
  data: { nombre: string; meta?: number | null },
) {
  await assertDentroDelLimite(userId, 'habitos', () =>
    prisma.habito.count({ where: { userId, activo: true } }),
  )

  const total = await prisma.habito.count({ where: { userId } })

  return prisma.habito.create({
    data: {
      userId,
      nombre: data.nombre,
      meta: data.meta ?? null,
      orden: total,
    },
  })
}

export async function actualizarHabito(
  userId: string,
  data: {
    id: string
    nombre?: string
    meta?: number | null
    activo?: boolean
  },
) {
  const { id, ...cambios } = data

  const { count } = await prisma.habito.updateMany({
    where: { id, userId },
    data: cambios,
  })

  if (count === 0) {
    throw new Error('Hábito no encontrado')
  }

  return prisma.habito.findFirstOrThrow({ where: { id, userId } })
}

/** Reordena en bloque: `ids` trae el orden final completo del usuario. */
export async function reordenarHabitos(userId: string, ids: Array<string>) {
  await prisma.$transaction(
    ids.map((id, orden) =>
      prisma.habito.updateMany({ where: { id, userId }, data: { orden } }),
    ),
  )
}

/**
 * Hábitos del usuario ya combinados con sus registros del mes, en la forma
 * exacta que espera `HabitGrid` (ver src/components/data/types.ts).
 */
export async function obtenerFilasDelMes(
  userId: string,
  anio: number,
  mes: number,
): Promise<Array<HabitRow>> {
  const habitos = await listarHabitos(userId)
  const total = daysInMonth(anio, mes)

  const registros = await prisma.registroHabito.findMany({
    where: {
      habitoId: { in: habitos.map((h) => h.id) },
      fecha: { gte: fechaUTC(anio, mes, 1), lte: fechaUTC(anio, mes, total) },
    },
    select: { habitoId: true, fecha: true, estado: true },
  })

  const porHabito = new Map<string, Map<number, EstadoRegistro>>()
  for (const registro of registros) {
    const porDia = porHabito.get(registro.habitoId) ?? new Map()
    // Postgres devuelve `fecha` como medianoche UTC: leer el día con
    // getUTCDate(), nunca con getDate() (ver comentario de fechaUTC).
    porDia.set(registro.fecha.getUTCDate(), registro.estado)
    porHabito.set(registro.habitoId, porDia)
  }

  // "Futuro" es cualquier día posterior a hoy, sin importar si cae en el mes
  // consultado o en uno completamente por delante (p. ej. mirar el año que
  // viene). Ambos lados se expresan como el mismo contador de día — aquí UTC
  // es solo una forma cómoda de comparar (anio, mes, dia), no un huso horario.
  const hoyComoDia = hoyUTC()

  return habitos.map((habito) => {
    const porDia = porHabito.get(habito.id)
    const records: Record<number, HabitStatus> = {}

    for (let dia = 1; dia <= total; dia++) {
      if (Date.UTC(anio, mes, dia) > hoyComoDia) {
        records[dia] = 'futuro'
        continue
      }

      const estado = porDia?.get(dia)
      records[dia] = estado ? mapEstado(estado) : 'vacio'
    }

    return {
      habit: {
        id: habito.id,
        name: habito.nombre,
        target: habito.meta ?? undefined,
      },
      records,
    }
  })
}

/**
 * Racha actual y máxima de un hábito, a partir de todo su historial de
 * registros cumplidos (no solo el mes visible).
 */
export async function calcularRachas(
  userId: string,
  habitoId: string,
): Promise<Racha> {
  const registros = await prisma.registroHabito.findMany({
    where: { habitoId, habito: { userId }, estado: EstadoRegistro.CUMPLIDO },
    select: { fecha: true },
  })

  return computeStreaks(registros.map((r) => diaUTC(r.fecha)))
}

export interface ResumenDelMes {
  filas: Array<HabitRow>
  /** Racha de cada hábito, indexada por su id. */
  rachas: Record<string, Racha>
}

/** Todo lo que necesita el dashboard del mes en una sola llamada. */
export async function obtenerResumenDelMes(
  userId: string,
  anio: number,
  mes: number,
): Promise<ResumenDelMes> {
  const filas = await obtenerFilasDelMes(userId, anio, mes)

  const listaRachas = await Promise.all(
    filas.map((fila) => calcularRachas(userId, fila.habit.id)),
  )

  const rachas: Record<string, Racha> = {}
  filas.forEach((fila, i) => {
    rachas[fila.habit.id] = listaRachas[i]
  })

  return { filas, rachas }
}

export async function marcarRegistro(
  userId: string,
  data: {
    habitoId: string
    anio: number
    mes: number
    dia: number
    estado: 'cumplido' | 'fallado'
  },
) {
  await requireOwnHabito(userId, data.habitoId)

  const fecha = fechaUTC(data.anio, data.mes, data.dia)
  const estado = toEstado(data.estado)

  return prisma.registroHabito.upsert({
    where: { habitoId_fecha: { habitoId: data.habitoId, fecha } },
    create: { habitoId: data.habitoId, fecha, estado },
    update: { estado },
  })
}

export async function desmarcarRegistro(
  userId: string,
  data: { habitoId: string; anio: number; mes: number; dia: number },
) {
  await requireOwnHabito(userId, data.habitoId)

  await prisma.registroHabito.deleteMany({
    where: {
      habitoId: data.habitoId,
      fecha: fechaUTC(data.anio, data.mes, data.dia),
    },
  })
}
