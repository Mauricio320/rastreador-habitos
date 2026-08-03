import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  Trash2Icon,
  UtensilsCrossed,
} from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'

import { PageHeader } from '#/components/layout/page-header'
import {
  DailyBarChart,
  DataTable,
  EmptyState,
  StatCard,
} from '#/components/data'
import type { Column } from '#/components/data'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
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
  crearComida,
  eliminarComida,
  guardarMetaNutricional,
} from '#/lib/nutrition.functions'
import type { TipoComidaStr } from '#/lib/nutrition.server'
import {
  META_NUTRICIONAL_KEY,
  caloriasMesKey,
  caloriasMesQueryOptions,
  diaKey,
  metaNutricionalQueryOptions,
  resumenDiaQueryOptions,
} from '#/lib/nutrition.queries'
import { formatLongDate, formatNumber, formatPercent } from '#/lib/format'

const searchSchema = z.object({
  anio: z.number().int().min(2000).max(2100).optional(),
  mes: z.number().int().min(0).max(11).optional(),
  dia: z.number().int().min(1).max(31).optional(),
})

function resolveDia(search: { anio?: number; mes?: number; dia?: number }) {
  const hoy = new Date()
  return {
    anio: search.anio ?? hoy.getFullYear(),
    mes: search.mes ?? hoy.getMonth(),
    dia: search.dia ?? hoy.getDate(),
  }
}

export const Route = createFileRoute('/app/alimentacion')({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => resolveDia(search),
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(
        resumenDiaQueryOptions(deps.anio, deps.mes, deps.dia),
      ),
      context.queryClient.ensureQueryData(
        caloriasMesQueryOptions(deps.anio, deps.mes),
      ),
      context.queryClient.ensureQueryData(metaNutricionalQueryOptions()),
    ])
  },
  head: () => ({ meta: [{ title: 'Alimentación · Rastreador de Hábitos' }] }),
  component: AlimentacionPage,
})

const TIPO_LABEL: Record<TipoComidaStr, string> = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
  snack: 'Snack',
}

interface ComidaFormValue {
  tipo: TipoComidaStr
  descripcion: string
  calorias: string
  proteina: string
  carbohidratos: string
  grasa: string
}

function comidaVacia(): ComidaFormValue {
  return {
    tipo: 'desayuno',
    descripcion: '',
    calorias: '',
    proteina: '',
    carbohidratos: '',
    grasa: '',
  }
}

interface MetaFormValue {
  calorias: string
  proteina: string
  carbohidratos: string
  grasa: string
}

function AlimentacionPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { anio, mes, dia } = resolveDia(search)
  const queryClient = useQueryClient()

  const resumen = useSuspenseQuery(resumenDiaQueryOptions(anio, mes, dia))
  const caloriasMes = useSuspenseQuery(caloriasMesQueryOptions(anio, mes))
  const metaQuery = useSuspenseQuery(metaNutricionalQueryOptions())

  const { comidas, totales } = resumen.data
  const meta = metaQuery.data

  function irADia(deltaDias: number) {
    const fecha = new Date(anio, mes, dia + deltaDias)
    void navigate({
      search: (prev) => ({
        ...prev,
        anio: fecha.getFullYear(),
        mes: fecha.getMonth(),
        dia: fecha.getDate(),
      }),
    })
  }

  function irAHoy() {
    const hoy = new Date()
    void navigate({
      search: (prev) => ({
        ...prev,
        anio: hoy.getFullYear(),
        mes: hoy.getMonth(),
        dia: hoy.getDate(),
      }),
    })
  }

  // --- Agregar / eliminar comida ---------------------------------------------
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formValue, setFormValue] = useState<ComidaFormValue>(comidaVacia())

  const crearComidaFn = useServerFn(crearComida)
  const eliminarComidaFn = useServerFn(eliminarComida)

  function invalidarDia() {
    void queryClient.invalidateQueries({ queryKey: diaKey(anio, mes, dia) })
    void queryClient.invalidateQueries({ queryKey: caloriasMesKey(anio, mes) })
  }

  const crearComidaMutation = useMutation({
    mutationFn: () => {
      const numero = (v: string) => (v.trim() === '' ? null : Number(v))
      return crearComidaFn({
        data: {
          anio,
          mes,
          dia,
          tipo: formValue.tipo,
          descripcion: formValue.descripcion,
          calorias: numero(formValue.calorias),
          proteina: numero(formValue.proteina),
          carbohidratos: numero(formValue.carbohidratos),
          grasa: numero(formValue.grasa),
        },
      })
    },
    onSuccess: () => {
      invalidarDia()
      toast.success('Comida registrada')
      setDialogOpen(false)
    },
    onError: () => toast.error('No se pudo registrar la comida'),
  })

  const eliminarComidaMutation = useMutation({
    mutationFn: (id: string) => eliminarComidaFn({ data: { id } }),
    onSuccess: () => {
      invalidarDia()
      toast.success('Comida eliminada')
    },
    onError: () => toast.error('No se pudo eliminar la comida'),
  })

  function abrirAgregar() {
    setFormValue(comidaVacia())
    setDialogOpen(true)
  }

  // --- Meta nutricional -------------------------------------------------------
  const [metaDialogOpen, setMetaDialogOpen] = useState(false)
  const [metaForm, setMetaForm] = useState<MetaFormValue>({
    calorias: '',
    proteina: '',
    carbohidratos: '',
    grasa: '',
  })
  const guardarMetaFn = useServerFn(guardarMetaNutricional)

  const guardarMetaMutation = useMutation({
    mutationFn: () => {
      const numero = (v: string) => (v.trim() === '' ? null : Number(v))
      return guardarMetaFn({
        data: {
          calorias: numero(metaForm.calorias),
          proteina: numero(metaForm.proteina),
          carbohidratos: numero(metaForm.carbohidratos),
          grasa: numero(metaForm.grasa),
        },
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: META_NUTRICIONAL_KEY })
      void queryClient.invalidateQueries({
        queryKey: caloriasMesKey(anio, mes),
      })
      toast.success('Meta nutricional guardada')
      setMetaDialogOpen(false)
    },
    onError: () => toast.error('No se pudo guardar la meta'),
  })

  function abrirMeta() {
    setMetaForm({
      calorias: meta?.calorias ? String(meta.calorias) : '',
      proteina: meta?.proteina ? String(meta.proteina) : '',
      carbohidratos: meta?.carbohidratos ? String(meta.carbohidratos) : '',
      grasa: meta?.grasa ? String(meta.grasa) : '',
    })
    setMetaDialogOpen(true)
  }

  function captionDeMacro(valor: number, objetivo: number | null | undefined) {
    if (!objetivo) return undefined
    return `de ${formatNumber(objetivo)} (${formatPercent((valor / objetivo) * 100, { decimals: 0 })})`
  }

  const columnas: Array<Column<(typeof comidas)[number]>> = [
    { id: 'tipo', header: 'Tipo', cell: (c) => TIPO_LABEL[c.tipo] },
    {
      id: 'descripcion',
      header: 'Descripción',
      cell: (c) => (
        <span className="block max-w-56 truncate">{c.descripcion}</span>
      ),
    },
    {
      id: 'calorias',
      header: 'Kcal',
      numeric: true,
      cell: (c) => c.calorias ?? '—',
    },
    {
      id: 'proteina',
      header: 'Prot.',
      numeric: true,
      cell: (c) => c.proteina ?? '—',
    },
    {
      id: 'carbohidratos',
      header: 'Carb.',
      numeric: true,
      cell: (c) => c.carbohidratos ?? '—',
    },
    {
      id: 'grasa',
      header: 'Grasa',
      numeric: true,
      cell: (c) => c.grasa ?? '—',
    },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: (c) => (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Eliminar ${c.descripcion}`}
            onClick={() => eliminarComidaMutation.mutate(c.id)}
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
        kicker="Panel diario"
        title="Alimentación"
        description="Registra tus comidas y compáralas con tu meta de macros."
        actions={
          <>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Día anterior"
                onClick={() => irADia(-1)}
              >
                <ChevronLeftIcon />
              </Button>
              <Button variant="outline" size="sm" onClick={irAHoy}>
                {formatLongDate(new Date(anio, mes, dia))}
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Día siguiente"
                onClick={() => irADia(1)}
              >
                <ChevronRightIcon />
              </Button>
            </div>
            <Button size="sm" onClick={abrirAgregar}>
              <PlusIcon />
              Agregar comida
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Calorías"
          value={`${formatNumber(totales.calorias)} kcal`}
          caption={captionDeMacro(totales.calorias, meta?.calorias)}
        />
        <StatCard
          label="Proteína"
          value={`${formatNumber(totales.proteina)} g`}
          caption={captionDeMacro(totales.proteina, meta?.proteina)}
        />
        <StatCard
          label="Carbohidratos"
          value={`${formatNumber(totales.carbohidratos)} g`}
          caption={captionDeMacro(totales.carbohidratos, meta?.carbohidratos)}
        />
        <StatCard
          label="Grasa"
          value={`${formatNumber(totales.grasa)} g`}
          caption={captionDeMacro(totales.grasa, meta?.grasa)}
        />
      </div>

      <section className="panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="kicker">Calorías del mes vs. meta</p>
          <Button variant="ghost" size="sm" onClick={abrirMeta}>
            {meta ? 'Editar meta' : 'Configurar meta'}
          </Button>
        </div>
        {meta?.calorias ? (
          <DailyBarChart values={caloriasMes.data} height={72} />
        ) : (
          <p className="t-subheadline text-fg-muted">
            Configura una meta de calorías para ver tu progreso del mes.
          </p>
        )}
      </section>

      {comidas.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="Todavía no registraste comidas hoy"
          description="Agrega tu primera comida del día."
          action={
            <Button size="sm" onClick={abrirAgregar}>
              <PlusIcon />
              Agregar comida
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={columnas}
          rows={comidas}
          rowKey={(c) => c.id}
          caption={`Comidas registradas el ${formatLongDate(new Date(anio, mes, dia))}`}
          pageSize={10}
        />
      )}

      {/* Agregar comida ------------------------------------------------------- */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva comida</DialogTitle>
            <DialogDescription>
              Los macros son opcionales: registra solo lo que quieras contar.
            </DialogDescription>
          </DialogHeader>

          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!formValue.descripcion.trim()) return
              crearComidaMutation.mutate()
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="comida-tipo">Tipo</Label>
              <Select
                value={formValue.tipo}
                onValueChange={(value) =>
                  setFormValue((prev) => ({
                    ...prev,
                    tipo: value as TipoComidaStr,
                  }))
                }
              >
                <SelectTrigger id="comida-tipo" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(TIPO_LABEL) as Array<TipoComidaStr>).map(
                    (tipo) => (
                      <SelectItem key={tipo} value={tipo}>
                        {TIPO_LABEL[tipo]}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comida-descripcion">Descripción</Label>
              <Input
                id="comida-descripcion"
                value={formValue.descripcion}
                onChange={(event) =>
                  setFormValue((prev) => ({
                    ...prev,
                    descripcion: event.target.value,
                  }))
                }
                placeholder="Pollo con arroz y ensalada"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="comida-calorias">Calorías (opcional)</Label>
                <Input
                  id="comida-calorias"
                  type="number"
                  min={0}
                  className="num"
                  value={formValue.calorias}
                  onChange={(event) =>
                    setFormValue((prev) => ({
                      ...prev,
                      calorias: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comida-proteina">Proteína, g (opcional)</Label>
                <Input
                  id="comida-proteina"
                  type="number"
                  min={0}
                  className="num"
                  value={formValue.proteina}
                  onChange={(event) =>
                    setFormValue((prev) => ({
                      ...prev,
                      proteina: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comida-carbos">
                  Carbohidratos, g (opcional)
                </Label>
                <Input
                  id="comida-carbos"
                  type="number"
                  min={0}
                  className="num"
                  value={formValue.carbohidratos}
                  onChange={(event) =>
                    setFormValue((prev) => ({
                      ...prev,
                      carbohidratos: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comida-grasa">Grasa, g (opcional)</Label>
                <Input
                  id="comida-grasa"
                  type="number"
                  min={0}
                  className="num"
                  value={formValue.grasa}
                  onChange={(event) =>
                    setFormValue((prev) => ({
                      ...prev,
                      grasa: event.target.value,
                    }))
                  }
                />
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
                loading={crearComidaMutation.isPending}
                disabled={!formValue.descripcion.trim()}
              >
                Registrar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Meta nutricional ----------------------------------------------------- */}
      <Dialog open={metaDialogOpen} onOpenChange={setMetaDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Meta nutricional</DialogTitle>
            <DialogDescription>
              Deja en blanco lo que no quieras contar. Se compara contra el
              total del día.
            </DialogDescription>
          </DialogHeader>

          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              guardarMetaMutation.mutate()
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="meta-calorias">Calorías</Label>
                <Input
                  id="meta-calorias"
                  type="number"
                  min={0}
                  className="num"
                  value={metaForm.calorias}
                  onChange={(event) =>
                    setMetaForm((prev) => ({
                      ...prev,
                      calorias: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="meta-proteina">Proteína, g</Label>
                <Input
                  id="meta-proteina"
                  type="number"
                  min={0}
                  className="num"
                  value={metaForm.proteina}
                  onChange={(event) =>
                    setMetaForm((prev) => ({
                      ...prev,
                      proteina: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="meta-carbos">Carbohidratos, g</Label>
                <Input
                  id="meta-carbos"
                  type="number"
                  min={0}
                  className="num"
                  value={metaForm.carbohidratos}
                  onChange={(event) =>
                    setMetaForm((prev) => ({
                      ...prev,
                      carbohidratos: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="meta-grasa">Grasa, g</Label>
                <Input
                  id="meta-grasa"
                  type="number"
                  min={0}
                  className="num"
                  value={metaForm.grasa}
                  onChange={(event) =>
                    setMetaForm((prev) => ({
                      ...prev,
                      grasa: event.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setMetaDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" loading={guardarMetaMutation.isPending}>
                Guardar meta
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
