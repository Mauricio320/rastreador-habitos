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
  CopyIcon,
  Dumbbell,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '#/components/layout/page-header'
import { DataTable, EmptyState, StatCard, StreakBadge } from '#/components/data'
import type { Column } from '#/components/data'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Textarea } from '#/components/ui/textarea'
import { Skeleton } from '#/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'

import {
  crearRutina,
  actualizarRutina as actualizarRutinaFn,
  crearEjercicioRutina,
  eliminarEjercicioRutina,
  crearSesion,
  eliminarSesion,
  crearEjercicioSesion,
  eliminarEjercicioSesion,
  copiarEjerciciosDeRutina,
} from '#/lib/fitness.functions'
import type { RutinaResumen, SesionResumen } from '#/lib/fitness.server'
import {
  RUTINAS_KEY,
  SESIONES_KEY,
  ejerciciosRutinaKey,
  ejerciciosRutinaQueryOptions,
  ejerciciosSesionKey,
  ejerciciosSesionQueryOptions,
  rachaEntrenamientoQueryOptions,
  rutinasQueryOptions,
  sesionesQueryOptions,
} from '#/lib/fitness.queries'
import { formatLongDateUTC, formatNumber } from '#/lib/format'
import { fromDateInputValue, hoyTriple } from '#/lib/date-columns'

export const Route = createFileRoute('/app/entrenamientos')({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(rutinasQueryOptions()),
      context.queryClient.ensureQueryData(sesionesQueryOptions()),
      context.queryClient.ensureQueryData(rachaEntrenamientoQueryOptions()),
    ])
  },
  head: () => ({ meta: [{ title: 'Entrenamientos · Rastreador de Hábitos' }] }),
  component: EntrenamientosPage,
})

interface RutinaFormValue {
  id: string | null
  nombre: string
  descripcion: string
}

function rutinaVacia(): RutinaFormValue {
  return { id: null, nombre: '', descripcion: '' }
}

interface EjercicioRutinaFormValue {
  nombre: string
  seriesObjetivo: string
  repeticionesObjetivo: string
  pesoObjetivo: string
}

function ejercicioRutinaVacio(): EjercicioRutinaFormValue {
  return {
    nombre: '',
    seriesObjetivo: '',
    repeticionesObjetivo: '',
    pesoObjetivo: '',
  }
}

interface SesionFormValue {
  fecha: string
  rutinaId: string
  duracionMinutos: string
  notas: string
}

const SIN_RUTINA = 'ninguna'

function sesionVacia(): SesionFormValue {
  const hoy = hoyTriple()
  return {
    fecha: `${hoy.anio}-${String(hoy.mes + 1).padStart(2, '0')}-${String(hoy.dia).padStart(2, '0')}`,
    rutinaId: SIN_RUTINA,
    duracionMinutos: '',
    notas: '',
  }
}

interface EjercicioSesionFormValue {
  nombre: string
  series: string
  repeticiones: string
  peso: string
}

function ejercicioSesionVacio(): EjercicioSesionFormValue {
  return { nombre: '', series: '', repeticiones: '', peso: '' }
}

function EntrenamientosPage() {
  const queryClient = useQueryClient()
  const rutinasQuery = useSuspenseQuery(rutinasQueryOptions())
  const sesionesQuery = useSuspenseQuery(sesionesQueryOptions())
  const rachaQuery = useSuspenseQuery(rachaEntrenamientoQueryOptions())

  const rutinas = rutinasQuery.data
  const sesiones = sesionesQuery.data
  const racha = rachaQuery.data
  const rutinasActivas = rutinas.filter((r) => r.activo)

  // --- Crear / editar rutina --------------------------------------------------
  const [rutinaDialogOpen, setRutinaDialogOpen] = useState(false)
  const [rutinaForm, setRutinaForm] = useState<RutinaFormValue>(rutinaVacia())

  const crearRutinaFn = useServerFn(crearRutina)
  const actualizarRutinaMutFn = useServerFn(actualizarRutinaFn)

  const guardarRutinaMutation = useMutation({
    mutationFn: async (valor: RutinaFormValue) => {
      const descripcion =
        valor.descripcion.trim() === '' ? null : valor.descripcion.trim()
      if (valor.id) {
        return actualizarRutinaMutFn({
          data: { id: valor.id, nombre: valor.nombre, descripcion },
        })
      }
      return crearRutinaFn({ data: { nombre: valor.nombre, descripcion } })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RUTINAS_KEY })
      toast.success(rutinaForm.id ? 'Rutina actualizada' : 'Rutina creada')
      setRutinaDialogOpen(false)
    },
    onError: () => toast.error('No se pudo guardar la rutina'),
  })

  const archivarRutinaMutation = useMutation({
    mutationFn: (id: string) =>
      actualizarRutinaMutFn({ data: { id, activo: false } }),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: RUTINAS_KEY })
      const nombre = rutinas.find((r) => r.id === id)?.nombre
      toast.success(nombre ? `«${nombre}» archivada` : 'Rutina archivada')
    },
    onError: () => toast.error('No se pudo archivar la rutina'),
  })

  function abrirCrearRutina() {
    setRutinaForm(rutinaVacia())
    setRutinaDialogOpen(true)
  }

  function abrirEditarRutina(rutina: RutinaResumen) {
    setRutinaForm({
      id: rutina.id,
      nombre: rutina.nombre,
      descripcion: rutina.descripcion ?? '',
    })
    setRutinaDialogOpen(true)
  }

  // --- Ejercicios de una rutina ------------------------------------------------
  const [rutinaDeEjercicios, setRutinaDeEjercicios] =
    useState<RutinaResumen | null>(null)
  const [nuevoEjercicioRutina, setNuevoEjercicioRutina] =
    useState<EjercicioRutinaFormValue>(ejercicioRutinaVacio())

  const crearEjercicioRutinaFn = useServerFn(crearEjercicioRutina)
  const eliminarEjercicioRutinaFn = useServerFn(eliminarEjercicioRutina)

  const ejerciciosRutinaQuery = useQuery({
    ...ejerciciosRutinaQueryOptions(rutinaDeEjercicios?.id ?? ''),
    enabled: rutinaDeEjercicios !== null,
  })

  const crearEjercicioRutinaMutation = useMutation({
    mutationFn: () => {
      if (!rutinaDeEjercicios) throw new Error('Sin rutina seleccionada')
      return crearEjercicioRutinaFn({
        data: {
          rutinaId: rutinaDeEjercicios.id,
          nombre: nuevoEjercicioRutina.nombre,
          seriesObjetivo: Number(nuevoEjercicioRutina.seriesObjetivo),
          repeticionesObjetivo: Number(
            nuevoEjercicioRutina.repeticionesObjetivo,
          ),
          pesoObjetivo:
            nuevoEjercicioRutina.pesoObjetivo.trim() === ''
              ? null
              : Number(nuevoEjercicioRutina.pesoObjetivo),
        },
      })
    },
    onSuccess: () => {
      if (!rutinaDeEjercicios) return
      void queryClient.invalidateQueries({
        queryKey: ejerciciosRutinaKey(rutinaDeEjercicios.id),
      })
      void queryClient.invalidateQueries({ queryKey: RUTINAS_KEY })
      setNuevoEjercicioRutina(ejercicioRutinaVacio())
    },
    onError: () => toast.error('No se pudo agregar el ejercicio'),
  })

  const eliminarEjercicioRutinaMutation = useMutation({
    mutationFn: (id: string) => eliminarEjercicioRutinaFn({ data: { id } }),
    onSuccess: () => {
      if (!rutinaDeEjercicios) return
      void queryClient.invalidateQueries({
        queryKey: ejerciciosRutinaKey(rutinaDeEjercicios.id),
      })
      void queryClient.invalidateQueries({ queryKey: RUTINAS_KEY })
    },
    onError: () => toast.error('No se pudo eliminar el ejercicio'),
  })

  function abrirEjerciciosRutina(rutina: RutinaResumen) {
    setRutinaDeEjercicios(rutina)
    setNuevoEjercicioRutina(ejercicioRutinaVacio())
  }

  // --- Registrar / eliminar sesión ----------------------------------------------
  const [sesionDialogOpen, setSesionDialogOpen] = useState(false)
  const [sesionForm, setSesionForm] = useState<SesionFormValue>(sesionVacia())

  const crearSesionFn = useServerFn(crearSesion)
  const eliminarSesionFn = useServerFn(eliminarSesion)

  const crearSesionMutation = useMutation({
    mutationFn: () => {
      const { anio, mes, dia } = fromDateInputValue(sesionForm.fecha)
      return crearSesionFn({
        data: {
          anio,
          mes,
          dia,
          rutinaId:
            sesionForm.rutinaId === SIN_RUTINA ? null : sesionForm.rutinaId,
          duracionMinutos:
            sesionForm.duracionMinutos.trim() === ''
              ? null
              : Number(sesionForm.duracionMinutos),
          notas:
            sesionForm.notas.trim() === '' ? null : sesionForm.notas.trim(),
        },
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SESIONES_KEY })
      void queryClient.invalidateQueries({
        queryKey: rachaEntrenamientoQueryOptions().queryKey,
      })
      toast.success('Sesión registrada')
      setSesionDialogOpen(false)
    },
    onError: () => toast.error('No se pudo registrar la sesión'),
  })

  const eliminarSesionMutation = useMutation({
    mutationFn: (id: string) => eliminarSesionFn({ data: { id } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SESIONES_KEY })
      void queryClient.invalidateQueries({
        queryKey: rachaEntrenamientoQueryOptions().queryKey,
      })
      toast.success('Sesión eliminada')
    },
    onError: () => toast.error('No se pudo eliminar la sesión'),
  })

  function abrirRegistrarSesion() {
    setSesionForm(sesionVacia())
    setSesionDialogOpen(true)
  }

  // --- Ejercicios de una sesión --------------------------------------------------
  const [sesionDeEjercicios, setSesionDeEjercicios] =
    useState<SesionResumen | null>(null)
  const [nuevoEjercicioSesion, setNuevoEjercicioSesion] =
    useState<EjercicioSesionFormValue>(ejercicioSesionVacio())

  const crearEjercicioSesionFn = useServerFn(crearEjercicioSesion)
  const eliminarEjercicioSesionFn = useServerFn(eliminarEjercicioSesion)
  const copiarEjerciciosDeRutinaFn = useServerFn(copiarEjerciciosDeRutina)

  const ejerciciosSesionQuery = useQuery({
    ...ejerciciosSesionQueryOptions(sesionDeEjercicios?.id ?? ''),
    enabled: sesionDeEjercicios !== null,
  })

  function invalidarEjerciciosSesion() {
    if (!sesionDeEjercicios) return
    void queryClient.invalidateQueries({
      queryKey: ejerciciosSesionKey(sesionDeEjercicios.id),
    })
    void queryClient.invalidateQueries({ queryKey: SESIONES_KEY })
  }

  const crearEjercicioSesionMutation = useMutation({
    mutationFn: () => {
      if (!sesionDeEjercicios) throw new Error('Sin sesión seleccionada')
      return crearEjercicioSesionFn({
        data: {
          sesionId: sesionDeEjercicios.id,
          nombre: nuevoEjercicioSesion.nombre,
          series: Number(nuevoEjercicioSesion.series),
          repeticiones: Number(nuevoEjercicioSesion.repeticiones),
          peso:
            nuevoEjercicioSesion.peso.trim() === ''
              ? null
              : Number(nuevoEjercicioSesion.peso),
        },
      })
    },
    onSuccess: () => {
      invalidarEjerciciosSesion()
      setNuevoEjercicioSesion(ejercicioSesionVacio())
    },
    onError: () => toast.error('No se pudo agregar el ejercicio'),
  })

  const eliminarEjercicioSesionMutation = useMutation({
    mutationFn: (id: string) => eliminarEjercicioSesionFn({ data: { id } }),
    onSuccess: () => invalidarEjerciciosSesion(),
    onError: () => toast.error('No se pudo eliminar el ejercicio'),
  })

  const copiarEjerciciosMutation = useMutation({
    mutationFn: () => {
      if (!sesionDeEjercicios) throw new Error('Sin sesión seleccionada')
      return copiarEjerciciosDeRutinaFn({
        data: { sesionId: sesionDeEjercicios.id },
      })
    },
    onSuccess: (copiados) => {
      invalidarEjerciciosSesion()
      if (copiados.length === 0) {
        toast.error(
          'Esta sesión no tiene una rutina asociada, o ya tiene ejercicios',
        )
      } else {
        toast.success(`${copiados.length} ejercicios copiados de la rutina`)
      }
    },
    onError: () => toast.error('No se pudo copiar el plan de la rutina'),
  })

  function abrirEjerciciosSesion(sesion: SesionResumen) {
    setSesionDeEjercicios(sesion)
    setNuevoEjercicioSesion(ejercicioSesionVacio())
  }

  // --- Columnas ------------------------------------------------------------------
  const columnasRutinas: Array<Column<RutinaResumen>> = [
    {
      id: 'nombre',
      header: 'Rutina',
      cell: (rutina) => (
        <span className="block max-w-48 truncate">{rutina.nombre}</span>
      ),
    },
    {
      id: 'ejercicios',
      header: 'Ejercicios',
      numeric: true,
      cell: (r) => r.totalEjercicios,
    },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: (rutina) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Ejercicios de ${rutina.nombre}`}
            onClick={() => abrirEjerciciosRutina(rutina)}
          >
            <Dumbbell />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Editar ${rutina.nombre}`}
            onClick={() => abrirEditarRutina(rutina)}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Archivar ${rutina.nombre}`}
            onClick={() => archivarRutinaMutation.mutate(rutina.id)}
            loading={
              archivarRutinaMutation.isPending &&
              archivarRutinaMutation.variables === rutina.id
            }
          >
            <Archive />
          </Button>
        </div>
      ),
    },
  ]

  const columnasSesiones: Array<Column<SesionResumen>> = [
    {
      id: 'fecha',
      header: 'Fecha',
      cell: (sesion) => formatLongDateUTC(sesion.fecha),
    },
    {
      id: 'rutina',
      header: 'Rutina',
      cell: (sesion) => sesion.rutinaNombre ?? 'Libre',
    },
    {
      id: 'duracion',
      header: 'Duración',
      numeric: true,
      cell: (sesion) =>
        sesion.duracionMinutos ? `${sesion.duracionMinutos} min` : '—',
    },
    {
      id: 'ejercicios',
      header: 'Ejercicios',
      numeric: true,
      cell: (s) => s.totalEjercicios,
    },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: (sesion) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Ver ejercicios de la sesión"
            onClick={() => abrirEjerciciosSesion(sesion)}
          >
            <Dumbbell />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Eliminar sesión"
            onClick={() => eliminarSesionMutation.mutate(sesion.id)}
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
        kicker="Panel de entrenamientos"
        title="Entrenamientos"
        description="Rutinas con su plan de ejercicios y el seguimiento de lo que realmente hiciste."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={abrirCrearRutina}>
              <PlusIcon />
              Nueva rutina
            </Button>
            <Button size="sm" onClick={abrirRegistrarSesion}>
              <PlusIcon />
              Registrar sesión
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="panel flex items-center justify-between p-4">
          <div>
            <p className="kicker mb-1.5">Racha de entrenamiento</p>
            <StreakBadge current={racha.actual} best={racha.maxima} />
          </div>
        </div>
        <StatCard
          label="Sesiones registradas"
          value={formatNumber(sesiones.length)}
        />
        <StatCard
          label="Rutinas activas"
          value={formatNumber(rutinasActivas.length)}
        />
      </div>

      <section>
        <p className="kicker mb-3">Tus rutinas</p>
        {rutinasActivas.length === 0 ? (
          <EmptyState
            icon={Dumbbell}
            title="Todavía no tienes rutinas"
            description="Crea una rutina y define los ejercicios que la componen."
            action={
              <Button size="sm" onClick={abrirCrearRutina}>
                <PlusIcon />
                Crear rutina
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columnasRutinas}
            rows={rutinasActivas}
            rowKey={(r) => r.id}
            caption="Tus rutinas activas y cuántos ejercicios tiene cada una"
            pageSize={8}
          />
        )}
      </section>

      <section>
        <p className="kicker mb-3">Sesiones recientes</p>
        {sesiones.length === 0 ? (
          <EmptyState
            icon={Dumbbell}
            title="Todavía no registraste ninguna sesión"
            description="Registra tu primer entrenamiento, siguiendo una rutina o libre."
            action={
              <Button size="sm" onClick={abrirRegistrarSesion}>
                <PlusIcon />
                Registrar sesión
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columnasSesiones}
            rows={sesiones}
            rowKey={(s) => s.id}
            caption="Tus sesiones de entrenamiento más recientes"
            pageSize={8}
          />
        )}
      </section>

      {/* Crear / editar rutina -------------------------------------------------- */}
      <Dialog open={rutinaDialogOpen} onOpenChange={setRutinaDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {rutinaForm.id ? 'Editar rutina' : 'Nueva rutina'}
            </DialogTitle>
            <DialogDescription>
              Agrega los ejercicios después de crearla, desde el icono de
              mancuerna.
            </DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!rutinaForm.nombre.trim()) return
              guardarRutinaMutation.mutate(rutinaForm)
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="rutina-nombre">Nombre</Label>
              <Input
                id="rutina-nombre"
                value={rutinaForm.nombre}
                onChange={(event) =>
                  setRutinaForm((prev) => ({
                    ...prev,
                    nombre: event.target.value,
                  }))
                }
                placeholder="Día de pierna"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rutina-descripcion">Descripción (opcional)</Label>
              <Textarea
                id="rutina-descripcion"
                rows={3}
                value={rutinaForm.descripcion}
                onChange={(event) =>
                  setRutinaForm((prev) => ({
                    ...prev,
                    descripcion: event.target.value,
                  }))
                }
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setRutinaDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                loading={guardarRutinaMutation.isPending}
                disabled={!rutinaForm.nombre.trim()}
              >
                {rutinaForm.id ? 'Guardar' : 'Crear'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Ejercicios de una rutina ------------------------------------------------ */}
      <Dialog
        open={rutinaDeEjercicios !== null}
        onOpenChange={(open) => !open && setRutinaDeEjercicios(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Ejercicios de «{rutinaDeEjercicios?.nombre}»
            </DialogTitle>
            <DialogDescription>
              El plan de la rutina: series y repeticiones objetivo.
            </DialogDescription>
          </DialogHeader>

          {ejerciciosRutinaQuery.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div className="max-h-64 space-y-1 overflow-y-auto">
              {ejerciciosRutinaQuery.data?.length ? (
                ejerciciosRutinaQuery.data.map((ejercicio) => (
                  <div
                    key={ejercicio.id}
                    className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5 hover:bg-fill-4"
                  >
                    <p className="t-subheadline text-fg">
                      {ejercicio.nombre}
                      <span className="num text-fg-muted">
                        {' '}
                        — {ejercicio.seriesObjetivo}×
                        {ejercicio.repeticionesObjetivo}
                        {ejercicio.pesoObjetivo
                          ? ` · ${ejercicio.pesoObjetivo} kg`
                          : ''}
                      </span>
                    </p>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Eliminar ejercicio"
                      onClick={() =>
                        eliminarEjercicioRutinaMutation.mutate(ejercicio.id)
                      }
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                ))
              ) : (
                <p className="t-subheadline text-fg-muted">
                  Todavía no hay ejercicios en esta rutina.
                </p>
              )}
            </div>
          )}

          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (
                nuevoEjercicioRutina.nombre.trim() &&
                nuevoEjercicioRutina.seriesObjetivo &&
                nuevoEjercicioRutina.repeticionesObjetivo
              ) {
                crearEjercicioRutinaMutation.mutate()
              }
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="ejercicio-rutina-nombre">Ejercicio</Label>
                <Input
                  id="ejercicio-rutina-nombre"
                  value={nuevoEjercicioRutina.nombre}
                  onChange={(event) =>
                    setNuevoEjercicioRutina((prev) => ({
                      ...prev,
                      nombre: event.target.value,
                    }))
                  }
                  placeholder="Sentadilla"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ejercicio-rutina-series">Series</Label>
                <Input
                  id="ejercicio-rutina-series"
                  type="number"
                  min={1}
                  className="num"
                  value={nuevoEjercicioRutina.seriesObjetivo}
                  onChange={(event) =>
                    setNuevoEjercicioRutina((prev) => ({
                      ...prev,
                      seriesObjetivo: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ejercicio-rutina-reps">Repeticiones</Label>
                <Input
                  id="ejercicio-rutina-reps"
                  type="number"
                  min={1}
                  className="num"
                  value={nuevoEjercicioRutina.repeticionesObjetivo}
                  onChange={(event) =>
                    setNuevoEjercicioRutina((prev) => ({
                      ...prev,
                      repeticionesObjetivo: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="ejercicio-rutina-peso">
                  Peso, kg (opcional)
                </Label>
                <Input
                  id="ejercicio-rutina-peso"
                  type="number"
                  min={0}
                  className="num"
                  value={nuevoEjercicioRutina.pesoObjetivo}
                  onChange={(event) =>
                    setNuevoEjercicioRutina((prev) => ({
                      ...prev,
                      pesoObjetivo: event.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <DialogFooter className="mt-3">
              <Button
                type="submit"
                size="sm"
                loading={crearEjercicioRutinaMutation.isPending}
                disabled={
                  !nuevoEjercicioRutina.nombre.trim() ||
                  !nuevoEjercicioRutina.seriesObjetivo ||
                  !nuevoEjercicioRutina.repeticionesObjetivo
                }
              >
                Agregar ejercicio
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Registrar sesión --------------------------------------------------------- */}
      <Dialog open={sesionDialogOpen} onOpenChange={setSesionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar sesión</DialogTitle>
            <DialogDescription>
              Puedes seguir una rutina o registrar una sesión libre.
            </DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              crearSesionMutation.mutate()
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="sesion-fecha">Fecha</Label>
              <Input
                id="sesion-fecha"
                type="date"
                value={sesionForm.fecha}
                onChange={(event) =>
                  setSesionForm((prev) => ({
                    ...prev,
                    fecha: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sesion-rutina">Rutina (opcional)</Label>
              <Select
                value={sesionForm.rutinaId}
                onValueChange={(value) =>
                  setSesionForm((prev) => ({ ...prev, rutinaId: value }))
                }
              >
                <SelectTrigger id="sesion-rutina" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SIN_RUTINA}>
                    Ninguna, sesión libre
                  </SelectItem>
                  {rutinasActivas.map((rutina) => (
                    <SelectItem key={rutina.id} value={rutina.id}>
                      {rutina.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sesion-duracion">
                Duración en minutos (opcional)
              </Label>
              <Input
                id="sesion-duracion"
                type="number"
                min={1}
                className="num"
                value={sesionForm.duracionMinutos}
                onChange={(event) =>
                  setSesionForm((prev) => ({
                    ...prev,
                    duracionMinutos: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sesion-notas">Notas (opcional)</Label>
              <Textarea
                id="sesion-notas"
                rows={2}
                value={sesionForm.notas}
                onChange={(event) =>
                  setSesionForm((prev) => ({
                    ...prev,
                    notas: event.target.value,
                  }))
                }
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setSesionDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" loading={crearSesionMutation.isPending}>
                Registrar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Ejercicios de una sesión --------------------------------------------------- */}
      <Dialog
        open={sesionDeEjercicios !== null}
        onOpenChange={(open) => !open && setSesionDeEjercicios(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Ejercicios de la sesión del{' '}
              {sesionDeEjercicios
                ? formatLongDateUTC(sesionDeEjercicios.fecha)
                : ''}
            </DialogTitle>
            <DialogDescription>
              Lo que realmente hiciste: series, repeticiones y peso.
            </DialogDescription>
          </DialogHeader>

          {sesionDeEjercicios?.rutinaNombre ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => copiarEjerciciosMutation.mutate()}
              loading={copiarEjerciciosMutation.isPending}
            >
              <CopyIcon />
              Copiar plan de «{sesionDeEjercicios.rutinaNombre}»
            </Button>
          ) : null}

          {ejerciciosSesionQuery.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div className="max-h-64 space-y-1 overflow-y-auto">
              {ejerciciosSesionQuery.data?.length ? (
                ejerciciosSesionQuery.data.map((ejercicio) => (
                  <div
                    key={ejercicio.id}
                    className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5 hover:bg-fill-4"
                  >
                    <p className="t-subheadline text-fg">
                      {ejercicio.nombre}
                      <span className="num text-fg-muted">
                        {' '}
                        — {ejercicio.series}×{ejercicio.repeticiones}
                        {ejercicio.peso ? ` · ${ejercicio.peso} kg` : ''}
                      </span>
                    </p>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Eliminar ejercicio"
                      onClick={() =>
                        eliminarEjercicioSesionMutation.mutate(ejercicio.id)
                      }
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                ))
              ) : (
                <p className="t-subheadline text-fg-muted">
                  Todavía no hay ejercicios registrados en esta sesión.
                </p>
              )}
            </div>
          )}

          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (
                nuevoEjercicioSesion.nombre.trim() &&
                nuevoEjercicioSesion.series &&
                nuevoEjercicioSesion.repeticiones
              ) {
                crearEjercicioSesionMutation.mutate()
              }
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="ejercicio-sesion-nombre">Ejercicio</Label>
                <Input
                  id="ejercicio-sesion-nombre"
                  value={nuevoEjercicioSesion.nombre}
                  onChange={(event) =>
                    setNuevoEjercicioSesion((prev) => ({
                      ...prev,
                      nombre: event.target.value,
                    }))
                  }
                  placeholder="Sentadilla"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ejercicio-sesion-series">Series</Label>
                <Input
                  id="ejercicio-sesion-series"
                  type="number"
                  min={1}
                  className="num"
                  value={nuevoEjercicioSesion.series}
                  onChange={(event) =>
                    setNuevoEjercicioSesion((prev) => ({
                      ...prev,
                      series: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ejercicio-sesion-reps">Repeticiones</Label>
                <Input
                  id="ejercicio-sesion-reps"
                  type="number"
                  min={1}
                  className="num"
                  value={nuevoEjercicioSesion.repeticiones}
                  onChange={(event) =>
                    setNuevoEjercicioSesion((prev) => ({
                      ...prev,
                      repeticiones: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="ejercicio-sesion-peso">
                  Peso, kg (opcional)
                </Label>
                <Input
                  id="ejercicio-sesion-peso"
                  type="number"
                  min={0}
                  className="num"
                  value={nuevoEjercicioSesion.peso}
                  onChange={(event) =>
                    setNuevoEjercicioSesion((prev) => ({
                      ...prev,
                      peso: event.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <DialogFooter className="mt-3">
              <Button
                type="submit"
                size="sm"
                loading={crearEjercicioSesionMutation.isPending}
                disabled={
                  !nuevoEjercicioSesion.nombre.trim() ||
                  !nuevoEjercicioSesion.series ||
                  !nuevoEjercicioSesion.repeticiones
                }
              >
                Agregar ejercicio
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
