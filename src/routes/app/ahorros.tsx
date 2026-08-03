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
  Archive,
  PencilIcon,
  PiggyBank,
  PlusIcon,
  Trash2Icon,
} from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '#/components/layout/page-header'
import { DataTable, EmptyState } from '#/components/data'
import type { Column } from '#/components/data'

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
  crearMeta,
  actualizarMeta as actualizarMetaFn,
  crearAporte,
  eliminarAporte,
} from '#/lib/savings.functions'
import type { EstadoMeta, MetaResumen } from '#/lib/savings.server'
import {
  METAS_KEY,
  aportesKey,
  aportesQueryOptions,
  metasQueryOptions,
} from '#/lib/savings.queries'
import { formatCurrency, formatLongDateUTC, formatPercent } from '#/lib/format'
import {
  fromDateInputValue,
  hoyTriple,
  toDateInputValue,
} from '#/lib/date-columns'

export const Route = createFileRoute('/app/ahorros')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(metasQueryOptions())
  },
  head: () => ({ meta: [{ title: 'Ahorros · Rastreador de Hábitos' }] }),
  component: AhorrosPage,
})

const ESTADO_LABEL: Record<EstadoMeta, string> = {
  en_progreso: 'En progreso',
  cumplida: 'Cumplida',
  vencida: 'Vencida',
}

const ESTADO_VARIANT: Record<
  EstadoMeta,
  'default' | 'outline' | 'destructive'
> = {
  en_progreso: 'outline',
  cumplida: 'default',
  vencida: 'destructive',
}

interface MetaFormValue {
  id: string | null
  nombre: string
  descripcion: string
  montoMeta: string
  fechaObjetivo: string
}

function metaVacia(): MetaFormValue {
  return {
    id: null,
    nombre: '',
    descripcion: '',
    montoMeta: '',
    fechaObjetivo: '',
  }
}

function AhorrosPage() {
  const queryClient = useQueryClient()
  const metasQuery = useSuspenseQuery(metasQueryOptions())
  const metas = metasQuery.data

  // --- Crear / editar meta ---------------------------------------------------
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formValue, setFormValue] = useState<MetaFormValue>(metaVacia())

  const crearFn = useServerFn(crearMeta)
  const actualizarFn = useServerFn(actualizarMetaFn)

  const guardarMetaMutation = useMutation({
    mutationFn: async (valor: MetaFormValue) => {
      const descripcion =
        valor.descripcion.trim() === '' ? null : valor.descripcion.trim()
      const fechaObjetivo =
        valor.fechaObjetivo.trim() === ''
          ? null
          : fromDateInputValue(valor.fechaObjetivo)
      const montoMeta = Number(valor.montoMeta)

      if (valor.id) {
        return actualizarFn({
          data: {
            id: valor.id,
            nombre: valor.nombre,
            descripcion,
            montoMeta,
            fechaObjetivo,
          },
        })
      }
      return crearFn({
        data: { nombre: valor.nombre, descripcion, montoMeta, fechaObjetivo },
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: METAS_KEY })
      toast.success(formValue.id ? 'Meta actualizada' : 'Meta creada')
      setDialogOpen(false)
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : 'No se pudo guardar la meta',
      )
    },
  })

  function abrirCrear() {
    setFormValue(metaVacia())
    setDialogOpen(true)
  }

  function abrirEditar(meta: MetaResumen) {
    setFormValue({
      id: meta.id,
      nombre: meta.nombre,
      descripcion: meta.descripcion ?? '',
      montoMeta: String(meta.montoMeta),
      fechaObjetivo: meta.fechaObjetivo
        ? toDateInputValue(meta.fechaObjetivo)
        : '',
    })
    setDialogOpen(true)
  }

  // --- Archivar (conserva el historial de aportes, no hay borrado real) ----
  const archivarMutation = useMutation({
    mutationFn: (id: string) => actualizarFn({ data: { id, activo: false } }),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: METAS_KEY })
      const nombre = metas.find((m) => m.id === id)?.nombre
      toast.success(nombre ? `«${nombre}» archivada` : 'Meta archivada')
    },
    onError: () => toast.error('No se pudo archivar la meta'),
  })

  // --- Aportes ------------------------------------------------------------------
  const [metaDeAportes, setMetaDeAportes] = useState<MetaResumen | null>(null)
  const [nuevoAporte, setNuevoAporte] = useState({ monto: '', nota: '' })

  const crearAporteFn = useServerFn(crearAporte)
  const eliminarAporteFn = useServerFn(eliminarAporte)

  const aportesQuery = useQuery({
    ...aportesQueryOptions(metaDeAportes?.id ?? ''),
    enabled: metaDeAportes !== null,
  })

  const crearAporteMutation = useMutation({
    mutationFn: async () => {
      if (!metaDeAportes) return
      const monto = Number(nuevoAporte.monto)
      await crearAporteFn({
        data: {
          metaAhorroId: metaDeAportes.id,
          ...hoyTriple(),
          monto,
          nota: nuevoAporte.nota.trim() === '' ? null : nuevoAporte.nota.trim(),
        },
      })
    },
    onSuccess: () => {
      if (!metaDeAportes) return
      void queryClient.invalidateQueries({
        queryKey: aportesKey(metaDeAportes.id),
      })
      void queryClient.invalidateQueries({ queryKey: METAS_KEY })
      toast.success('Aporte registrado')
      setNuevoAporte({ monto: '', nota: '' })
    },
    onError: () => toast.error('No se pudo registrar el aporte'),
  })

  const eliminarAporteMutation = useMutation({
    mutationFn: (id: string) => eliminarAporteFn({ data: { id } }),
    onSuccess: () => {
      if (!metaDeAportes) return
      void queryClient.invalidateQueries({
        queryKey: aportesKey(metaDeAportes.id),
      })
      void queryClient.invalidateQueries({ queryKey: METAS_KEY })
      toast.success('Aporte eliminado')
    },
    onError: () => toast.error('No se pudo eliminar el aporte'),
  })

  function abrirAportes(meta: MetaResumen) {
    setMetaDeAportes(meta)
    setNuevoAporte({ monto: '', nota: '' })
  }

  const columnas: Array<Column<MetaResumen>> = [
    {
      id: 'nombre',
      header: 'Meta',
      cell: (meta) => (
        <span className="block max-w-48 truncate">{meta.nombre}</span>
      ),
    },
    {
      id: 'estado',
      header: 'Estado',
      cell: (meta) => (
        <Badge variant={ESTADO_VARIANT[meta.estado]}>
          {ESTADO_LABEL[meta.estado]}
        </Badge>
      ),
    },
    {
      id: 'progreso',
      header: 'Progreso',
      numeric: true,
      cell: (meta) => (
        <span>
          {formatPercent(meta.porcentaje)} ·{' '}
          {formatCurrency(meta.montoAhorrado)} de{' '}
          {formatCurrency(meta.montoMeta)}
        </span>
      ),
    },
    {
      id: 'fechaObjetivo',
      header: 'Fecha objetivo',
      cell: (meta) =>
        meta.fechaObjetivo ? formatLongDateUTC(meta.fechaObjetivo) : '—',
    },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: (meta) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Aportes de ${meta.nombre}`}
            onClick={() => abrirAportes(meta)}
          >
            <PiggyBank />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Editar ${meta.nombre}`}
            onClick={() => abrirEditar(meta)}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Archivar ${meta.nombre}`}
            onClick={() => archivarMutation.mutate(meta.id)}
            loading={
              archivarMutation.isPending &&
              archivarMutation.variables === meta.id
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
        kicker="Panel de ahorros"
        title="Ahorros"
        description="Metas de ahorro con aportes y retiros, y cuánto te falta para llegar."
        actions={
          <Button size="sm" onClick={abrirCrear}>
            <PlusIcon />
            Nueva meta
          </Button>
        }
      />

      {metas.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="Todavía no tienes metas de ahorro"
          description="Crea una meta con un monto objetivo y registra tus aportes."
          action={
            <Button size="sm" onClick={abrirCrear}>
              <PlusIcon />
              Crear meta
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={columnas}
          rows={metas}
          rowKey={(meta) => meta.id}
          caption="Tus metas de ahorro, su progreso y su fecha objetivo"
          pageSize={8}
        />
      )}

      {/* Crear / editar --------------------------------------------------------- */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {formValue.id ? 'Editar meta' : 'Nueva meta de ahorro'}
            </DialogTitle>
            <DialogDescription>
              El progreso se calcula sumando todos los aportes registrados.
            </DialogDescription>
          </DialogHeader>

          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!formValue.nombre.trim() || !formValue.montoMeta) return
              guardarMetaMutation.mutate(formValue)
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="meta-nombre">Nombre</Label>
              <Input
                id="meta-nombre"
                value={formValue.nombre}
                onChange={(event) =>
                  setFormValue((prev) => ({
                    ...prev,
                    nombre: event.target.value,
                  }))
                }
                placeholder="Vacaciones de fin de año"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="meta-descripcion">Descripción (opcional)</Label>
              <Textarea
                id="meta-descripcion"
                rows={3}
                value={formValue.descripcion}
                onChange={(event) =>
                  setFormValue((prev) => ({
                    ...prev,
                    descripcion: event.target.value,
                  }))
                }
                placeholder="Para qué es esta meta"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="meta-monto">Monto objetivo (COP)</Label>
              <Input
                id="meta-monto"
                type="number"
                min={1}
                className="num"
                value={formValue.montoMeta}
                onChange={(event) =>
                  setFormValue((prev) => ({
                    ...prev,
                    montoMeta: event.target.value,
                  }))
                }
                placeholder="2000000"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="meta-fecha">Fecha objetivo (opcional)</Label>
              <div className="flex gap-2">
                <Input
                  id="meta-fecha"
                  type="date"
                  value={formValue.fechaObjetivo}
                  onChange={(event) =>
                    setFormValue((prev) => ({
                      ...prev,
                      fechaObjetivo: event.target.value,
                    }))
                  }
                />
                {formValue.fechaObjetivo ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setFormValue((prev) => ({ ...prev, fechaObjetivo: '' }))
                    }
                  >
                    Quitar
                  </Button>
                ) : null}
              </div>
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
                loading={guardarMetaMutation.isPending}
                disabled={!formValue.nombre.trim() || !formValue.montoMeta}
              >
                {formValue.id ? 'Guardar' : 'Crear'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Aportes --------------------------------------------------------------- */}
      <Dialog
        open={metaDeAportes !== null}
        onOpenChange={(open) => !open && setMetaDeAportes(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aportes de «{metaDeAportes?.nombre}»</DialogTitle>
            <DialogDescription>
              Un valor negativo se registra como retiro y resta del progreso.
            </DialogDescription>
          </DialogHeader>

          {aportesQuery.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div className="max-h-64 space-y-1 overflow-y-auto">
              {aportesQuery.data?.length ? (
                aportesQuery.data.map((aporte) => (
                  <div
                    key={aporte.id}
                    className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5 hover:bg-fill-4"
                  >
                    <div className="min-w-0">
                      <p className="t-subheadline text-fg">
                        <span
                          className={
                            aporte.monto < 0 ? 'text-danger' : 'text-success'
                          }
                        >
                          {formatCurrency(aporte.monto)}
                        </span>
                        <span className="text-fg-muted">
                          {' '}
                          · {formatLongDateUTC(aporte.fecha)}
                        </span>
                      </p>
                      {aporte.nota ? (
                        <p className="truncate t-footnote text-fg-muted">
                          {aporte.nota}
                        </p>
                      ) : null}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Eliminar aporte"
                      onClick={() => eliminarAporteMutation.mutate(aporte.id)}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                ))
              ) : (
                <p className="t-subheadline text-fg-muted">
                  Todavía no hay aportes para esta meta.
                </p>
              )}
            </div>
          )}

          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (nuevoAporte.monto.trim()) crearAporteMutation.mutate()
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="aporte-monto">Monto (COP)</Label>
                <Input
                  id="aporte-monto"
                  type="number"
                  className="num"
                  value={nuevoAporte.monto}
                  onChange={(event) =>
                    setNuevoAporte((prev) => ({
                      ...prev,
                      monto: event.target.value,
                    }))
                  }
                  placeholder="100000"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="aporte-nota">Nota (opcional)</Label>
                <Input
                  id="aporte-nota"
                  value={nuevoAporte.nota}
                  onChange={(event) =>
                    setNuevoAporte((prev) => ({
                      ...prev,
                      nota: event.target.value,
                    }))
                  }
                  placeholder="Quincena"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="submit"
                size="sm"
                loading={crearAporteMutation.isPending}
                disabled={!nuevoAporte.monto.trim()}
              >
                Registrar aporte de hoy
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
