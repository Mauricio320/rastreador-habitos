import { useEffect, useMemo, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  Archive,
  CalendarCheck,
  ChevronLeftIcon,
  ChevronRightIcon,
  PencilIcon,
  PlusIcon,
  TargetIcon,
  TrophyIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'

import { PageHeader } from '#/components/layout/page-header'
import {
  ALL_WEEKS,
  ChecklistCard,
  DailyBarChart,
  DataTable,
  EmptyState,
  HabitGrid,
  MetricTable,
  MonthTabs,
  NotesPanel,
  PeriodSelector,
  ProgressRing,
  RankingList,
  StatCard,
  StreakBadge,
} from '#/components/data'
import type { ChecklistItem, Column } from '#/components/data'
import type { HabitRow, HabitStatus } from '#/components/data/types'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'

import {
  crearHabito,
  actualizarHabito as actualizarHabitoFn,
  marcarRegistro,
  desmarcarRegistro,
} from '#/lib/habits.functions'
import { resumenDelMesQueryOptions, resumenKey } from '#/lib/habits.queries'
import {
  crearObjetivo,
  alternarObjetivo,
  guardarNota,
} from '#/lib/monthly.functions'
import {
  notaKey,
  notaQueryOptions,
  objetivosKey,
  objetivosQueryOptions,
} from '#/lib/monthly.queries'
import {
  computeDailyPercentages,
  computeMonthStats,
  siguienteEstado,
} from '#/lib/habit-stats'
import { daysInMonth, formatPercent, getWeeksOfMonth } from '#/lib/format'

const searchSchema = z.object({
  anio: z.number().int().min(2000).max(2100).optional(),
  mes: z.number().int().min(0).max(11).optional(),
})

function resolvePeriod(search: { anio?: number; mes?: number }) {
  const hoy = new Date()
  return {
    anio: search.anio ?? hoy.getFullYear(),
    mes: search.mes ?? hoy.getMonth(),
  }
}

export const Route = createFileRoute('/app/habitos')({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => resolvePeriod(search),
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(
        resumenDelMesQueryOptions(deps.anio, deps.mes),
      ),
      context.queryClient.ensureQueryData(
        objetivosQueryOptions(deps.anio, deps.mes),
      ),
      context.queryClient.ensureQueryData(
        notaQueryOptions(deps.anio, deps.mes),
      ),
    ])
  },
  head: () => ({ meta: [{ title: 'Hábitos · Rastreador de Hábitos' }] }),
  component: HabitosPage,
})

interface HabitoFormValue {
  id: string | null
  nombre: string
  meta: string
}

const HABITO_VACIO: HabitoFormValue = { id: null, nombre: '', meta: '' }

function HabitosPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { anio, mes } = resolvePeriod(search)
  const queryClient = useQueryClient()

  const resumen = useSuspenseQuery(resumenDelMesQueryOptions(anio, mes))
  const objetivosQuery = useSuspenseQuery(objetivosQueryOptions(anio, mes))
  const notaQuery = useSuspenseQuery(notaQueryOptions(anio, mes))

  const { filas, rachas } = resumen.data
  const totalDias = daysInMonth(anio, mes)
  const weeks = useMemo(() => getWeeksOfMonth(anio, mes), [anio, mes])

  const [semana, setSemana] = useState<string>(ALL_WEEKS)

  const diasDelMes = useMemo(
    () => Array.from({ length: totalDias }, (_, i) => i + 1),
    [totalDias],
  )
  const diasFiltrados = useMemo(() => {
    if (semana === ALL_WEEKS) return diasDelMes
    const semanaSeleccionada = weeks.find((w) => String(w.index) === semana)
    return semanaSeleccionada?.days.map((d) => d.day) ?? diasDelMes
  }, [semana, weeks, diasDelMes])

  // El resumen general, el ranking y las barras diarias son siempre del mes
  // completo; el selector de semana solo acota el anillo y la tabla de
  // métricas, igual que en la plantilla original.
  const statsMes = useMemo(
    () => computeMonthStats(filas, diasDelMes),
    [filas, diasDelMes],
  )
  const statsPeriodo = useMemo(
    () => computeMonthStats(filas, diasFiltrados),
    [filas, diasFiltrados],
  )
  const daily = useMemo(
    () => computeDailyPercentages(filas, totalDias),
    [filas, totalDias],
  )

  const liderRacha = useMemo(() => {
    return filas
      .map((fila) => ({ fila, racha: rachas[fila.habit.id] }))
      .sort((a, b) => b.racha.actual - a.racha.actual)[0]
  }, [filas, rachas])

  function irAMes(nextMes: number, nextAnio = anio) {
    void navigate({
      search: (prev) => ({ ...prev, anio: nextAnio, mes: nextMes }),
    })
  }

  // --- Marcar / desmarcar un día, con actualización optimista -------------
  const marcarFn = useServerFn(marcarRegistro)
  const desmarcarFn = useServerFn(desmarcarRegistro)

  const toggleMutation = useMutation({
    mutationFn: async (vars: {
      habitoId: string
      dia: number
      siguiente: HabitStatus
    }) => {
      if (vars.siguiente === 'vacio') {
        await desmarcarFn({
          data: { habitoId: vars.habitoId, anio, mes, dia: vars.dia },
        })
      } else {
        // siguienteEstado nunca produce 'futuro'; el ternario se lo confirma al tipo.
        const estado = vars.siguiente === 'cumplido' ? 'cumplido' : 'fallado'
        await marcarFn({
          data: { habitoId: vars.habitoId, anio, mes, dia: vars.dia, estado },
        })
      }
    },
    onMutate: async (vars) => {
      const key = resumenKey(anio, mes)
      await queryClient.cancelQueries({ queryKey: key })
      const previo = queryClient.getQueryData(key)

      queryClient.setQueryData(
        key,
        (actual: typeof resumen.data | undefined) => {
          if (!actual) return actual
          return {
            ...actual,
            filas: actual.filas.map((fila) =>
              fila.habit.id === vars.habitoId
                ? {
                    ...fila,
                    records: { ...fila.records, [vars.dia]: vars.siguiente },
                  }
                : fila,
            ),
          }
        },
      )

      return { previo }
    },
    onError: (_error, _vars, context) => {
      if (context?.previo)
        queryClient.setQueryData(resumenKey(anio, mes), context.previo)
      toast.error('No se pudo actualizar el hábito')
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: resumenKey(anio, mes) })
    },
  })

  function handleToggle(habitId: string, dia: number) {
    const fila = filas.find((f) => f.habit.id === habitId)
    if (!fila) return
    const siguiente = siguienteEstado(fila.records[dia])
    if (siguiente === null) return
    toggleMutation.mutate({ habitoId: habitId, dia, siguiente })
  }

  // --- Crear / editar hábito ------------------------------------------------
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formValue, setFormValue] = useState<HabitoFormValue>(HABITO_VACIO)

  const crearFn = useServerFn(crearHabito)
  const actualizarFn = useServerFn(actualizarHabitoFn)

  const guardarHabitoMutation = useMutation({
    mutationFn: async (valor: HabitoFormValue) => {
      const meta = valor.meta.trim() === '' ? null : Number(valor.meta)
      if (valor.id) {
        return actualizarFn({
          data: { id: valor.id, nombre: valor.nombre, meta },
        })
      }
      return crearFn({ data: { nombre: valor.nombre, meta } })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: resumenKey(anio, mes) })
      toast.success(formValue.id ? 'Hábito actualizado' : 'Hábito creado')
      setDialogOpen(false)
      setFormValue(HABITO_VACIO)
    },
    onError: () => toast.error('No se pudo guardar el hábito'),
  })

  const archivarMutation = useMutation({
    mutationFn: (habitoId: string) =>
      actualizarFn({ data: { id: habitoId, activo: false } }),
    onSuccess: (_data, habitoId) => {
      void queryClient.invalidateQueries({ queryKey: resumenKey(anio, mes) })
      const nombre = filas.find((f) => f.habit.id === habitoId)?.habit.name
      toast.success(nombre ? `"${nombre}" archivado` : 'Hábito archivado')
    },
    onError: () => toast.error('No se pudo archivar el hábito'),
  })

  function abrirCrear() {
    setFormValue(HABITO_VACIO)
    setDialogOpen(true)
  }

  function abrirEditar(fila: HabitRow) {
    setFormValue({
      id: fila.habit.id,
      nombre: fila.habit.name,
      meta: fila.habit.target ? String(fila.habit.target) : '',
    })
    setDialogOpen(true)
  }

  // --- Objetivos del mes ----------------------------------------------------
  const [nuevoObjetivo, setNuevoObjetivo] = useState('')
  const crearObjetivoFn = useServerFn(crearObjetivo)
  const alternarObjetivoFn = useServerFn(alternarObjetivo)

  const crearObjetivoMutation = useMutation({
    mutationFn: (etiqueta: string) =>
      crearObjetivoFn({ data: { anio, mes, etiqueta } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: objetivosKey(anio, mes) })
      setNuevoObjetivo('')
    },
    onError: () => toast.error('No se pudo crear el objetivo'),
  })

  const alternarObjetivoMutation = useMutation({
    mutationFn: (id: string) => alternarObjetivoFn({ data: { id } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: objetivosKey(anio, mes) })
    },
    onError: () => toast.error('No se pudo actualizar el objetivo'),
  })

  const objetivosItems: Array<ChecklistItem> = objetivosQuery.data.map((o) => ({
    id: o.id,
    label: o.etiqueta,
    done: o.cumplido,
  }))

  // --- Nota mensual, con autoguardado -----------------------------------
  const [notaLocal, setNotaLocal] = useState(notaQuery.data)
  const notaTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  )
  const guardarNotaFn = useServerFn(guardarNota)

  useEffect(() => {
    setNotaLocal(notaQuery.data)
  }, [notaQuery.data])

  useEffect(() => {
    return () => clearTimeout(notaTimeout.current)
  }, [])

  function handleNotaChange(valor: string) {
    setNotaLocal(valor)
    clearTimeout(notaTimeout.current)
    notaTimeout.current = setTimeout(() => {
      guardarNotaFn({ data: { anio, mes, contenido: valor } })
        .then(() => queryClient.setQueryData(notaKey(anio, mes), valor))
        .catch(() => toast.error('No se pudo guardar la nota'))
    }, 800)
  }

  // --- Tabla de gestión de hábitos ------------------------------------------
  const columnasHabitos: Array<Column<HabitRow>> = [
    { id: 'nombre', header: 'Hábito', cell: (fila) => fila.habit.name },
    {
      id: 'meta',
      header: 'Meta',
      numeric: true,
      cell: (fila) => (fila.habit.target ? `${fila.habit.target} días` : '—'),
    },
    {
      id: 'racha',
      header: 'Racha',
      cell: (fila) => (
        <StreakBadge
          size="sm"
          current={rachas[fila.habit.id].actual}
          best={rachas[fila.habit.id].maxima}
        />
      ),
    },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: (fila) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Editar ${fila.habit.name}`}
            onClick={() => abrirEditar(fila)}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Archivar ${fila.habit.name}`}
            onClick={() => archivarMutation.mutate(fila.habit.id)}
            loading={
              archivarMutation.isPending &&
              archivarMutation.variables === fila.habit.id
            }
          >
            <Archive />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Panel mensual"
        title="Hábitos"
        description="Registra tu progreso diario y revisa cómo va el mes."
        actions={
          <Button size="sm" onClick={abrirCrear}>
            <PlusIcon />
            Nuevo hábito
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Año anterior"
          onClick={() => irAMes(mes, anio - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <span className="num t-subheadline w-12 shrink-0 text-center text-fg">
          {anio}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Año siguiente"
          onClick={() => irAMes(mes, anio + 1)}
        >
          <ChevronRightIcon />
        </Button>
        <MonthTabs
          value={mes}
          year={anio}
          onValueChange={(m) => irAMes(m)}
          className="flex-1"
        />
      </div>

      {filas.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="Todavía no tienes hábitos"
          description="Crea el primero y empieza a registrar tu progreso diario."
          action={
            <Button size="sm" onClick={abrirCrear}>
              <PlusIcon />
              Crear hábito
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard
              label="Progreso general"
              value={formatPercent(statsMes.overallPercent)}
              caption="Del mes en curso"
              icon={TargetIcon}
            />
            <StatCard
              label="Hábitos activos"
              value={String(filas.length)}
              caption="Este mes"
              icon={CalendarCheck}
            />
            <StatCard
              label="Racha más larga activa"
              value={`${liderRacha.racha.actual} días`}
              caption={
                liderRacha.racha.actual > 0
                  ? liderRacha.fila.habit.name
                  : 'Ningún hábito en racha ahora'
              }
              icon={TrophyIcon}
            />
          </div>

          <section className="panel p-4">
            <p className="kicker mb-3">Progreso diario</p>
            <DailyBarChart values={daily} height={72} />
          </section>

          <HabitGrid
            year={anio}
            month={mes}
            rows={filas}
            onToggle={handleToggle}
          />

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="panel flex flex-col items-center gap-3 p-5">
              <ProgressRing
                value={statsPeriodo.overallPercent}
                caption="Progreso del periodo"
              />
              <StreakBadge
                current={liderRacha.racha.actual}
                best={liderRacha.racha.maxima}
                size="sm"
              />
            </div>

            <div className="panel p-5">
              <PeriodSelector
                weeks={weeks.length}
                value={semana}
                onValueChange={setSemana}
                className="mb-4"
              />
              <MetricTable rows={statsPeriodo.metrics} />
            </div>

            <div className="panel p-5">
              <p className="kicker mb-3">Top hábitos más consistentes</p>
              <RankingList
                entries={statsMes.ranking}
                footnote="El porcentaje puede superar el 100 % si superas la meta propuesta."
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="panel p-5">
              <p className="kicker mb-3">Objetivos del mes</p>
              <ChecklistCard
                items={objetivosItems}
                onToggle={(id) => alternarObjetivoMutation.mutate(id)}
              />
              <form
                className="mt-3 flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault()
                  const etiqueta = nuevoObjetivo.trim()
                  if (etiqueta) crearObjetivoMutation.mutate(etiqueta)
                }}
              >
                <Input
                  value={nuevoObjetivo}
                  onChange={(event) => setNuevoObjetivo(event.target.value)}
                  placeholder="Añadir un objetivo…"
                  aria-label="Nuevo objetivo del mes"
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="secondary"
                  loading={crearObjetivoMutation.isPending}
                  disabled={!nuevoObjetivo.trim()}
                >
                  Agregar
                </Button>
              </form>
            </div>

            <div className="panel p-5">
              <NotesPanel
                value={notaLocal}
                onChange={handleNotaChange}
                rows={7}
              />
            </div>
          </div>

          <section>
            <p className="kicker mb-3">Tus hábitos</p>
            <DataTable
              columns={columnasHabitos}
              rows={filas}
              rowKey={(fila) => fila.habit.id}
              caption="Hábitos activos, su meta y su racha"
              pageSize={8}
            />
          </section>
        </>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {formValue.id ? 'Editar hábito' : 'Nuevo hábito'}
            </DialogTitle>
            <DialogDescription>
              Los hábitos se registran a diario y se resumen al cerrar el mes.
            </DialogDescription>
          </DialogHeader>

          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!formValue.nombre.trim()) return
              guardarHabitoMutation.mutate(formValue)
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="habito-nombre">Nombre</Label>
              <Input
                id="habito-nombre"
                value={formValue.nombre}
                onChange={(event) =>
                  setFormValue((prev) => ({
                    ...prev,
                    nombre: event.target.value,
                  }))
                }
                placeholder="Ir al gimnasio"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="habito-meta">Meta mensual (opcional)</Label>
              <Input
                id="habito-meta"
                type="number"
                min={1}
                max={31}
                className="num"
                value={formValue.meta}
                onChange={(event) =>
                  setFormValue((prev) => ({
                    ...prev,
                    meta: event.target.value,
                  }))
                }
                placeholder="20"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                loading={guardarHabitoMutation.isPending}
                disabled={!formValue.nombre.trim()}
              >
                {formValue.id ? 'Guardar' : 'Crear'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
