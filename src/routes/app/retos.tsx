import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  Flame,
  MessageSquareText,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '#/components/layout/page-header'
import {
  DataTable,
  EmptyState,
  StreakBadge,
  HabitCell,
} from '#/components/data'
import type { Column } from '#/components/data'
import type { HabitStatus } from '#/components/data/types'
import { siguienteEstado } from '#/lib/habit-stats'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Textarea } from '#/components/ui/textarea'
import { Badge } from '#/components/ui/badge'
import { Skeleton } from '#/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'

import {
  crearReto,
  actualizarReto as actualizarRetoFn,
  eliminarReto,
  marcarRegistroReto,
  desmarcarRegistroReto,
  guardarActualizacion,
} from '#/lib/challenges.functions'
import type { RetoResumen, EstadoReto } from '#/lib/challenges.server'
import {
  RETOS_KEY,
  actualizacionesKey,
  actualizacionesQueryOptions,
  retosQueryOptions,
} from '#/lib/challenges.queries'
import { formatMonthName, formatPercent, formatRatio } from '#/lib/format'
import {
  fromDateInputValue,
  hoyTriple,
  toDateInputValue,
} from '#/lib/date-columns'

export const Route = createFileRoute('/app/retos')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(retosQueryOptions())
  },
  head: () => ({ meta: [{ title: 'Retos · Rastreador de Hábitos' }] }),
  component: RetosPage,
})

const ESTADO_LABEL: Record<EstadoReto, string> = {
  proximo: 'Próximo',
  vigente: 'Vigente',
  finalizado: 'Finalizado',
}

const ESTADO_VARIANT: Record<EstadoReto, 'default' | 'outline' | 'secondary'> =
  {
    proximo: 'outline',
    vigente: 'default',
    finalizado: 'secondary',
  }

interface RetoFormValue {
  id: string | null
  nombre: string
  descripcion: string
  fechaInicio: string
  fechaFin: string
  meta: string
}

function retoVacio(): RetoFormValue {
  const hoy = new Date()
  return {
    id: null,
    nombre: '',
    descripcion: '',
    fechaInicio: toDateInputValue(hoy),
    fechaFin: '',
    meta: '',
  }
}

function RetosPage() {
  const queryClient = useQueryClient()
  const retosQuery = useSuspenseQuery(retosQueryOptions())
  const retos = retosQuery.data

  // --- Marcar / desmarcar el día de hoy, con actualización optimista ------
  const marcarFn = useServerFn(marcarRegistroReto)
  const desmarcarFn = useServerFn(desmarcarRegistroReto)

  const toggleHoyMutation = useMutation({
    mutationFn: async (vars: { retoId: string; siguiente: HabitStatus }) => {
      const hoy = hoyTriple()
      if (vars.siguiente === 'vacio') {
        await desmarcarFn({ data: { retoId: vars.retoId, ...hoy } })
      } else {
        // siguienteEstado nunca produce 'futuro'; el ternario se lo confirma al tipo.
        const estado = vars.siguiente === 'cumplido' ? 'cumplido' : 'fallado'
        await marcarFn({ data: { retoId: vars.retoId, ...hoy, estado } })
      }
    },
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: RETOS_KEY })
      const previo = queryClient.getQueryData<Array<RetoResumen>>(RETOS_KEY)

      queryClient.setQueryData<Array<RetoResumen>>(RETOS_KEY, (actual) =>
        actual?.map((r) =>
          r.id === vars.retoId ? { ...r, estadoHoy: vars.siguiente } : r,
        ),
      )

      return { previo }
    },
    onError: (_error, _vars, context) => {
      if (context?.previo) queryClient.setQueryData(RETOS_KEY, context.previo)
      toast.error('No se pudo actualizar el reto')
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: RETOS_KEY })
    },
  })

  function handleToggleHoy(reto: RetoResumen) {
    const siguiente = siguienteEstado(reto.estadoHoy)
    if (siguiente === null) return
    toggleHoyMutation.mutate({ retoId: reto.id, siguiente })
  }

  // --- Crear / editar reto ---------------------------------------------------
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formValue, setFormValue] = useState<RetoFormValue>(retoVacio())

  const crearFn = useServerFn(crearReto)
  const actualizarFn = useServerFn(actualizarRetoFn)

  const guardarRetoMutation = useMutation({
    mutationFn: async (valor: RetoFormValue) => {
      const meta = valor.meta.trim() === '' ? null : Number(valor.meta)
      const descripcion =
        valor.descripcion.trim() === '' ? null : valor.descripcion.trim()
      const fechaInicio = fromDateInputValue(valor.fechaInicio)
      const fechaFin = fromDateInputValue(valor.fechaFin)

      if (valor.id) {
        return actualizarFn({
          data: {
            id: valor.id,
            nombre: valor.nombre,
            descripcion,
            meta,
            fechaInicio,
            fechaFin,
          },
        })
      }
      return crearFn({
        data: {
          nombre: valor.nombre,
          descripcion,
          meta,
          fechaInicio,
          fechaFin,
        },
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RETOS_KEY })
      toast.success(formValue.id ? 'Reto actualizado' : 'Reto creado')
      setDialogOpen(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : 'No se pudo guardar el reto',
      )
    },
  })

  function abrirCrear() {
    setFormValue(retoVacio())
    setDialogOpen(true)
  }

  function abrirEditar(reto: RetoResumen) {
    setFormValue({
      id: reto.id,
      nombre: reto.nombre,
      descripcion: reto.descripcion ?? '',
      fechaInicio: toDateInputValue(reto.fechaInicio),
      fechaFin: toDateInputValue(reto.fechaFin),
      meta: reto.meta ? String(reto.meta) : '',
    })
    setDialogOpen(true)
  }

  // --- Eliminar (con confirmación: es un borrado real, sin archivo) --------
  const [retoAEliminar, setRetoAEliminar] = useState<RetoResumen | null>(null)
  const eliminarFn = useServerFn(eliminarReto)

  const eliminarMutation = useMutation({
    mutationFn: (id: string) => eliminarFn({ data: { id } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RETOS_KEY })
      toast.success('Reto eliminado')
      setRetoAEliminar(null)
    },
    onError: () => toast.error('No se pudo eliminar el reto'),
  })

  // --- Actualizaciones mensuales ---------------------------------------------
  const [retoDeActualizaciones, setRetoDeActualizaciones] =
    useState<RetoResumen | null>(null)
  const [textoActualizacion, setTextoActualizacion] = useState('')
  const guardarActualizacionFn = useServerFn(guardarActualizacion)

  const actualizacionesQuery = useQuery({
    ...actualizacionesQueryOptions(retoDeActualizaciones?.id ?? ''),
    enabled: retoDeActualizaciones !== null,
  })

  const guardarActualizacionMutation = useMutation({
    mutationFn: async () => {
      if (!retoDeActualizaciones) return
      const hoy = new Date()
      await guardarActualizacionFn({
        data: {
          retoId: retoDeActualizaciones.id,
          anio: hoy.getFullYear(),
          mes: hoy.getMonth(),
          contenido: textoActualizacion.trim(),
        },
      })
    },
    onSuccess: () => {
      if (!retoDeActualizaciones) return
      void queryClient.invalidateQueries({
        queryKey: actualizacionesKey(retoDeActualizaciones.id),
      })
      toast.success('Actualización guardada')
      setTextoActualizacion('')
    },
    onError: () => toast.error('No se pudo guardar la actualización'),
  })

  function abrirActualizaciones(reto: RetoResumen) {
    setRetoDeActualizaciones(reto)
    setTextoActualizacion('')
  }

  const columnas: Array<Column<RetoResumen>> = [
    {
      id: 'nombre',
      header: 'Reto',
      cell: (reto) => (
        <span className="block max-w-48 truncate">{reto.nombre}</span>
      ),
    },
    {
      id: 'estado',
      header: 'Estado',
      cell: (reto) => (
        <Badge variant={ESTADO_VARIANT[reto.estado]}>
          {ESTADO_LABEL[reto.estado]}
        </Badge>
      ),
    },
    {
      id: 'progreso',
      header: 'Progreso',
      numeric: true,
      cell: (reto) => (
        <span>
          {formatPercent(reto.porcentaje)} ·{' '}
          {formatRatio(reto.diasCumplidos, reto.meta ?? reto.duracionTotal)}
        </span>
      ),
    },
    {
      id: 'racha',
      header: 'Racha',
      cell: (reto) => (
        <StreakBadge
          size="sm"
          current={reto.racha.actual}
          best={reto.racha.maxima}
        />
      ),
    },
    {
      id: 'hoy',
      header: 'Hoy',
      cell: (reto) => (
        <HabitCell
          status={reto.estadoHoy}
          label={`${reto.nombre}, hoy, ${reto.estadoHoy}`}
          onToggle={
            reto.estado === 'vigente' ? () => handleToggleHoy(reto) : undefined
          }
        />
      ),
    },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: (reto) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actualizaciones de ${reto.nombre}`}
            onClick={() => abrirActualizaciones(reto)}
          >
            <MessageSquareText />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Editar ${reto.nombre}`}
            onClick={() => abrirEditar(reto)}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Eliminar ${reto.nombre}`}
            onClick={() => setRetoAEliminar(reto)}
          >
            <Trash2Icon />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Panel de retos"
        title="Retos"
        description="Compromisos con fecha de inicio y fin, con seguimiento diario y actualizaciones mensuales."
        actions={
          <Button size="sm" onClick={abrirCrear}>
            <PlusIcon />
            Nuevo reto
          </Button>
        }
      />

      {retos.length === 0 ? (
        <EmptyState
          icon={Flame}
          title="Todavía no tienes retos"
          description="Crea un reto con fecha de inicio y fin, y márcalo día a día."
          action={
            <Button size="sm" onClick={abrirCrear}>
              <PlusIcon />
              Crear reto
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={columnas}
          rows={retos}
          rowKey={(reto) => reto.id}
          caption="Tus retos, su progreso, racha y estado"
          pageSize={8}
        />
      )}

      {/* Crear / editar ------------------------------------------------------ */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {formValue.id ? 'Editar reto' : 'Nuevo reto'}
            </DialogTitle>
            <DialogDescription>
              Un reto tiene un rango de fechas propio: fuera de él no se puede
              marcar.
            </DialogDescription>
          </DialogHeader>

          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!formValue.nombre.trim() || !formValue.fechaFin) return
              guardarRetoMutation.mutate(formValue)
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="reto-nombre">Nombre</Label>
              <Input
                id="reto-nombre"
                value={formValue.nombre}
                onChange={(event) =>
                  setFormValue((prev) => ({
                    ...prev,
                    nombre: event.target.value,
                  }))
                }
                placeholder="75 días sin excusas"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reto-descripcion">Descripción (opcional)</Label>
              <Textarea
                id="reto-descripcion"
                rows={3}
                value={formValue.descripcion}
                onChange={(event) =>
                  setFormValue((prev) => ({
                    ...prev,
                    descripcion: event.target.value,
                  }))
                }
                placeholder="En qué consiste el reto"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reto-inicio">Fecha de inicio</Label>
                <Input
                  id="reto-inicio"
                  type="date"
                  value={formValue.fechaInicio}
                  onChange={(event) =>
                    setFormValue((prev) => ({
                      ...prev,
                      fechaInicio: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reto-fin">Fecha de fin</Label>
                <Input
                  id="reto-fin"
                  type="date"
                  value={formValue.fechaFin}
                  min={formValue.fechaInicio}
                  onChange={(event) =>
                    setFormValue((prev) => ({
                      ...prev,
                      fechaFin: event.target.value,
                    }))
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reto-meta">
                Meta de días cumplidos (opcional)
              </Label>
              <Input
                id="reto-meta"
                type="number"
                min={1}
                max={366}
                className="num"
                value={formValue.meta}
                onChange={(event) =>
                  setFormValue((prev) => ({
                    ...prev,
                    meta: event.target.value,
                  }))
                }
                placeholder="Todos los días del rango, si se deja vacío"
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
                loading={guardarRetoMutation.isPending}
                disabled={!formValue.nombre.trim() || !formValue.fechaFin}
              >
                {formValue.id ? 'Guardar' : 'Crear'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmar eliminación ------------------------------------------------ */}
      <Dialog
        open={retoAEliminar !== null}
        onOpenChange={(open) => !open && setRetoAEliminar(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar «{retoAEliminar?.nombre}»?</DialogTitle>
            <DialogDescription>
              Se borran también todos sus registros diarios y sus
              actualizaciones. No se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRetoAEliminar(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              loading={eliminarMutation.isPending}
              onClick={() =>
                retoAEliminar && eliminarMutation.mutate(retoAEliminar.id)
              }
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Actualizaciones mensuales --------------------------------------------- */}
      <Dialog
        open={retoDeActualizaciones !== null}
        onOpenChange={(open) => !open && setRetoDeActualizaciones(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Actualizaciones de «{retoDeActualizaciones?.nombre}»
            </DialogTitle>
            <DialogDescription>
              Un apunte por mes: cómo va el reto, qué ajustar, qué sigue.
            </DialogDescription>
          </DialogHeader>

          {actualizacionesQuery.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <div className="max-h-64 space-y-3 overflow-y-auto">
              {actualizacionesQuery.data?.length ? (
                actualizacionesQuery.data.map((actualizacion) => (
                  <div key={actualizacion.id} className="panel p-3">
                    <p className="kicker mb-1">
                      {formatMonthName(actualizacion.mes, actualizacion.anio)}
                    </p>
                    <p className="t-subheadline whitespace-pre-wrap text-fg">
                      {actualizacion.contenido}
                    </p>
                  </div>
                ))
              ) : (
                <p className="t-subheadline text-fg-muted">
                  Todavía no hay actualizaciones para este reto.
                </p>
              )}
            </div>
          )}

          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (textoActualizacion.trim())
                guardarActualizacionMutation.mutate()
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="reto-actualizacion">
                Actualización de{' '}
                {formatMonthName(
                  new Date().getMonth(),
                  new Date().getFullYear(),
                )}
              </Label>
              <Textarea
                id="reto-actualizacion"
                rows={3}
                value={textoActualizacion}
                onChange={(event) => setTextoActualizacion(event.target.value)}
                placeholder="Cómo va el mes…"
              />
            </div>
            <DialogFooter>
              <Button
                type="submit"
                size="sm"
                loading={guardarActualizacionMutation.isPending}
                disabled={!textoActualizacion.trim()}
              >
                Guardar actualización
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
