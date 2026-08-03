import { prisma } from '#/lib/db'
import { diaUTC, fechaUTC } from '#/lib/date-columns'
import { computeStreaks } from '#/lib/streaks'
import type { Racha } from '#/lib/streaks'
import { assertDentroDelLimite } from '#/lib/plan-limits.server'

export type { Racha }

/**
 * Consultas de rutinas (el plan) y sesiones de entrenamiento (lo que de
 * verdad se hizo). Misma separación plan/ejecución que Habito/RegistroHabito.
 *
 * Solo-servidor: recibe siempre el `userId` de la sesión ya resuelta y
 * comprueba la pertenencia antes de mutar. Lo que se expone al cliente está
 * en fitness.functions.ts.
 */

async function requireOwnRutina(userId: string, rutinaId: string) {
  const rutina = await prisma.rutina.findFirst({
    where: { id: rutinaId, userId },
    select: { id: true },
  })
  if (!rutina) throw new Error('Rutina no encontrada')
}

async function requireOwnSesion(userId: string, sesionId: string) {
  const sesion = await prisma.sesionEntrenamiento.findFirst({
    where: { id: sesionId, userId },
    select: { id: true },
  })
  if (!sesion) throw new Error('Sesión no encontrada')
}

// --- Rutinas -----------------------------------------------------------------

export function listarRutinas(
  userId: string,
  { incluirInactivas = false } = {},
) {
  return prisma.rutina.findMany({
    where: { userId, ...(incluirInactivas ? {} : { activo: true }) },
    orderBy: { orden: 'asc' },
  })
}

export async function crearRutina(
  userId: string,
  data: { nombre: string; descripcion?: string | null },
) {
  await assertDentroDelLimite(userId, 'rutinas', () =>
    prisma.rutina.count({ where: { userId, activo: true } }),
  )

  const total = await prisma.rutina.count({ where: { userId } })

  return prisma.rutina.create({
    data: {
      userId,
      nombre: data.nombre,
      descripcion: data.descripcion ?? null,
      orden: total,
    },
  })
}

export async function actualizarRutina(
  userId: string,
  data: {
    id: string
    nombre?: string
    descripcion?: string | null
    activo?: boolean
  },
) {
  const { id, ...cambios } = data
  const { count } = await prisma.rutina.updateMany({
    where: { id, userId },
    data: cambios,
  })

  if (count === 0) throw new Error('Rutina no encontrada')

  return prisma.rutina.findFirstOrThrow({ where: { id, userId } })
}

/** Reordena en bloque: `ids` trae el orden final completo del usuario. */
export async function reordenarRutinas(userId: string, ids: Array<string>) {
  await prisma.$transaction(
    ids.map((id, orden) =>
      prisma.rutina.updateMany({ where: { id, userId }, data: { orden } }),
    ),
  )
}

export interface RutinaResumen {
  id: string
  nombre: string
  descripcion: string | null
  activo: boolean
  totalEjercicios: number
}

/** Rutinas con el número de ejercicios que las componen, en una sola llamada. */
export async function obtenerResumenRutinas(
  userId: string,
): Promise<Array<RutinaResumen>> {
  const rutinas = await listarRutinas(userId)

  return Promise.all(
    rutinas.map(async (rutina) => {
      const totalEjercicios = await prisma.ejercicioRutina.count({
        where: { rutinaId: rutina.id },
      })
      return {
        id: rutina.id,
        nombre: rutina.nombre,
        descripcion: rutina.descripcion,
        activo: rutina.activo,
        totalEjercicios,
      }
    }),
  )
}

// --- Ejercicios de una rutina --------------------------------------------------

export async function crearEjercicioRutina(
  userId: string,
  data: {
    rutinaId: string
    nombre: string
    seriesObjetivo: number
    repeticionesObjetivo: number
    pesoObjetivo?: number | null
  },
) {
  await requireOwnRutina(userId, data.rutinaId)

  const orden = await prisma.ejercicioRutina.count({
    where: { rutinaId: data.rutinaId },
  })

  return prisma.ejercicioRutina.create({
    data: {
      rutinaId: data.rutinaId,
      nombre: data.nombre,
      seriesObjetivo: data.seriesObjetivo,
      repeticionesObjetivo: data.repeticionesObjetivo,
      pesoObjetivo: data.pesoObjetivo ?? null,
      orden,
    },
  })
}

export async function eliminarEjercicioRutina(userId: string, id: string) {
  const { count } = await prisma.ejercicioRutina.deleteMany({
    where: { id, rutina: { userId } },
  })
  if (count === 0) throw new Error('Ejercicio no encontrado')
}

export async function listarEjerciciosRutina(userId: string, rutinaId: string) {
  await requireOwnRutina(userId, rutinaId)

  return prisma.ejercicioRutina.findMany({
    where: { rutinaId },
    orderBy: { orden: 'asc' },
  })
}

// --- Sesiones de entrenamiento --------------------------------------------------

interface FechaTriple {
  anio: number
  mes: number
  dia: number
}

export async function crearSesion(
  userId: string,
  data: FechaTriple & {
    rutinaId?: string | null
    duracionMinutos?: number | null
    notas?: string | null
  },
) {
  if (data.rutinaId) await requireOwnRutina(userId, data.rutinaId)

  return prisma.sesionEntrenamiento.create({
    data: {
      userId,
      fecha: fechaUTC(data.anio, data.mes, data.dia),
      rutinaId: data.rutinaId ?? null,
      duracionMinutos: data.duracionMinutos ?? null,
      notas: data.notas ?? null,
    },
  })
}

export async function eliminarSesion(userId: string, id: string) {
  const { count } = await prisma.sesionEntrenamiento.deleteMany({
    where: { id, userId },
  })
  if (count === 0) throw new Error('Sesión no encontrada')
}

export interface SesionResumen {
  id: string
  fecha: Date
  duracionMinutos: number | null
  notas: string | null
  rutinaNombre: string | null
  totalEjercicios: number
}

/** Últimas 100 sesiones, con el nombre de su rutina y cuántos ejercicios registró. Se
 * acota el número: es un historial, no hace falta traer años de datos de una vez. */
export async function obtenerResumenSesiones(
  userId: string,
): Promise<Array<SesionResumen>> {
  const sesiones = await prisma.sesionEntrenamiento.findMany({
    where: { userId },
    orderBy: { fecha: 'desc' },
    take: 100,
    include: { rutina: { select: { nombre: true } } },
  })

  return Promise.all(
    sesiones.map(async (sesion) => {
      const totalEjercicios = await prisma.ejercicioSesion.count({
        where: { sesionId: sesion.id },
      })
      return {
        id: sesion.id,
        fecha: sesion.fecha,
        duracionMinutos: sesion.duracionMinutos,
        notas: sesion.notas,
        rutinaNombre: sesion.rutina?.nombre ?? null,
        totalEjercicios,
      }
    }),
  )
}

// --- Ejercicios de una sesión ----------------------------------------------------

export async function crearEjercicioSesion(
  userId: string,
  data: {
    sesionId: string
    nombre: string
    series: number
    repeticiones: number
    peso?: number | null
  },
) {
  await requireOwnSesion(userId, data.sesionId)

  const orden = await prisma.ejercicioSesion.count({
    where: { sesionId: data.sesionId },
  })

  return prisma.ejercicioSesion.create({
    data: {
      sesionId: data.sesionId,
      nombre: data.nombre,
      series: data.series,
      repeticiones: data.repeticiones,
      peso: data.peso ?? null,
      orden,
    },
  })
}

export async function eliminarEjercicioSesion(userId: string, id: string) {
  const { count } = await prisma.ejercicioSesion.deleteMany({
    where: { id, sesion: { userId } },
  })
  if (count === 0) throw new Error('Ejercicio no encontrado')
}

export async function listarEjerciciosSesion(userId: string, sesionId: string) {
  await requireOwnSesion(userId, sesionId)

  return prisma.ejercicioSesion.findMany({
    where: { sesionId },
    orderBy: { orden: 'asc' },
  })
}

/** Copia el plan de la rutina asociada como ejercicios de la sesión, con las
 * metas de la rutina como valores iniciales (el usuario ajusta lo que de
 * verdad hizo). No hace nada si la sesión no tiene rutina o ya tiene ejercicios. */
export async function copiarEjerciciosDeRutina(
  userId: string,
  sesionId: string,
) {
  await requireOwnSesion(userId, sesionId)

  const sesion = await prisma.sesionEntrenamiento.findFirstOrThrow({
    where: { id: sesionId, userId },
    select: { rutinaId: true },
  })
  if (!sesion.rutinaId) return []

  const yaTiene = await prisma.ejercicioSesion.count({ where: { sesionId } })
  if (yaTiene > 0) return []

  const plan = await prisma.ejercicioRutina.findMany({
    where: { rutinaId: sesion.rutinaId },
    orderBy: { orden: 'asc' },
  })

  await prisma.ejercicioSesion.createMany({
    data: plan.map((ejercicio, orden) => ({
      sesionId,
      nombre: ejercicio.nombre,
      series: ejercicio.seriesObjetivo,
      repeticiones: ejercicio.repeticionesObjetivo,
      peso: ejercicio.pesoObjetivo,
      orden,
    })),
  })

  return listarEjerciciosSesion(userId, sesionId)
}

/**
 * Racha de días consecutivos con al menos una sesión registrada (sin
 * importar cuántas). Se deduplican los días antes de pasarlos a
 * computeStreaks: a diferencia de RegistroHabito/RegistroReto, aquí sí puede
 * haber más de una sesión el mismo día, y sin deduplicar el cálculo de racha
 * confundiría "dos sesiones el mismo día" con "un salto de un día".
 */
export async function calcularRachaEntrenamiento(
  userId: string,
): Promise<Racha> {
  const sesiones = await prisma.sesionEntrenamiento.findMany({
    where: { userId },
    select: { fecha: true },
  })

  const dias = [...new Set(sesiones.map((s) => diaUTC(s.fecha)))]
  return computeStreaks(dias)
}
