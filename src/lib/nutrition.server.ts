import { TipoComida } from '#/generated/prisma/enums'
import { prisma } from '#/lib/db'
import { fechaUTC } from '#/lib/date-columns'
import { completionRate, daysInMonth } from '#/lib/format'

/**
 * Consultas de la meta nutricional y del registro de comidas.
 *
 * Solo-servidor: recibe siempre el `userId` de la sesión ya resuelta y
 * comprueba la pertenencia antes de mutar. Lo que se expone al cliente está
 * en nutrition.functions.ts.
 *
 * A diferencia de Hábitos/Retos/Ahorros, aquí no hay una entidad "padre" que
 * archivar: cada comida es una entrada de bitácora suelta (como AporteAhorro)
 * y se borra de verdad si está mal. La meta nutricional es una sola fila por
 * usuario — puede no existir todavía.
 */

export type TipoComidaStr = 'desayuno' | 'almuerzo' | 'cena' | 'snack'

const TIPO_A_STR: Record<TipoComida, TipoComidaStr> = {
  [TipoComida.DESAYUNO]: 'desayuno',
  [TipoComida.ALMUERZO]: 'almuerzo',
  [TipoComida.CENA]: 'cena',
  [TipoComida.SNACK]: 'snack',
}

const STR_A_TIPO: Record<TipoComidaStr, TipoComida> = {
  desayuno: TipoComida.DESAYUNO,
  almuerzo: TipoComida.ALMUERZO,
  cena: TipoComida.CENA,
  snack: TipoComida.SNACK,
}

interface FechaTriple {
  anio: number
  mes: number
  dia: number
}

interface Macros {
  calorias?: number | null
  proteina?: number | null
  carbohidratos?: number | null
  grasa?: number | null
}

export function obtenerMetaNutricional(userId: string) {
  return prisma.metaNutricional.findUnique({ where: { userId } })
}

export function guardarMetaNutricional(userId: string, data: Macros) {
  return prisma.metaNutricional.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  })
}

export async function limpiarMetaNutricional(userId: string) {
  await prisma.metaNutricional.deleteMany({ where: { userId } })
}

export async function crearComida(
  userId: string,
  data: FechaTriple & { tipo: TipoComidaStr; descripcion: string } & Macros,
) {
  const comida = await prisma.registroComida.create({
    data: {
      userId,
      fecha: fechaUTC(data.anio, data.mes, data.dia),
      tipo: STR_A_TIPO[data.tipo],
      descripcion: data.descripcion,
      calorias: data.calorias ?? null,
      proteina: data.proteina ?? null,
      carbohidratos: data.carbohidratos ?? null,
      grasa: data.grasa ?? null,
    },
  })

  return { ...comida, tipo: TIPO_A_STR[comida.tipo] }
}

export async function eliminarComida(userId: string, id: string) {
  const { count } = await prisma.registroComida.deleteMany({
    where: { id, userId },
  })

  if (count === 0) {
    throw new Error('Comida no encontrada')
  }
}

/**
 * Comidas de un día, en orden de desayuno → snack. El orden alfabético del
 * enum no serviría; Postgres ordena los enums nativos por su posición de
 * declaración, así que DESAYUNO/ALMUERZO/CENA/SNACK ya queda correcto con un
 * simple `orderBy: tipo asc` — coincide con el orden en que se declaró
 * TipoComida en el schema.
 */
export async function listarComidasDelDia(
  userId: string,
  anio: number,
  mes: number,
  dia: number,
) {
  const comidas = await prisma.registroComida.findMany({
    where: { userId, fecha: fechaUTC(anio, mes, dia) },
    orderBy: [{ tipo: 'asc' }, { creadoEn: 'asc' }],
  })

  return comidas.map((c) => ({ ...c, tipo: TIPO_A_STR[c.tipo] }))
}

export interface TotalesNutricionales {
  calorias: number
  proteina: number
  carbohidratos: number
  grasa: number
}

function sumarTotales(
  comidas: Array<{
    calorias: number | null
    proteina: number | null
    carbohidratos: number | null
    grasa: number | null
  }>,
): TotalesNutricionales {
  return comidas.reduce<TotalesNutricionales>(
    (acc, c) => ({
      calorias: acc.calorias + (c.calorias ?? 0),
      proteina: acc.proteina + (c.proteina ?? 0),
      carbohidratos: acc.carbohidratos + (c.carbohidratos ?? 0),
      grasa: acc.grasa + (c.grasa ?? 0),
    }),
    { calorias: 0, proteina: 0, carbohidratos: 0, grasa: 0 },
  )
}

export interface ResumenDia {
  comidas: Awaited<ReturnType<typeof listarComidasDelDia>>
  totales: TotalesNutricionales
  meta: Awaited<ReturnType<typeof obtenerMetaNutricional>>
}

/** Todo lo que necesita el panel del día, en una sola llamada. */
export async function obtenerResumenDia(
  userId: string,
  anio: number,
  mes: number,
  dia: number,
): Promise<ResumenDia> {
  const [comidas, meta] = await Promise.all([
    listarComidasDelDia(userId, anio, mes, dia),
    obtenerMetaNutricional(userId),
  ])

  return { comidas, totales: sumarTotales(comidas), meta }
}

/**
 * % de la meta de calorías cubierto cada día del mes, para `DailyBarChart`.
 * Sin meta de calorías configurada no hay contra qué medir: se devuelven
 * ceros y la UI lo explica en vez de mostrar una barra sin sentido.
 */
export async function obtenerCaloriasDiariasDelMes(
  userId: string,
  anio: number,
  mes: number,
): Promise<Array<number>> {
  const total = daysInMonth(anio, mes)
  const meta = await obtenerMetaNutricional(userId)

  if (!meta?.calorias) {
    return Array.from({ length: total }, () => 0)
  }

  const comidas = await prisma.registroComida.findMany({
    where: {
      userId,
      fecha: { gte: fechaUTC(anio, mes, 1), lte: fechaUTC(anio, mes, total) },
    },
    select: { fecha: true, calorias: true },
  })

  const porDia = new Map<number, number>()
  for (const comida of comidas) {
    const dia = comida.fecha.getUTCDate()
    porDia.set(dia, (porDia.get(dia) ?? 0) + (comida.calorias ?? 0))
  }

  return Array.from({ length: total }, (_, i) =>
    completionRate(porDia.get(i + 1) ?? 0, meta.calorias!),
  )
}
