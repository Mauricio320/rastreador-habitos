import { useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  CalendarCheck,
  PiggyBank,
  PlusIcon,
  TargetIcon,
  TrophyIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { AppShell } from '#/components/layout/app-shell'
import { PageHeader } from '#/components/layout/page-header'

import {
  ALL_WEEKS,
  ChecklistCard,
  DailyBarChart,
  DataTable,
  EmptyState,
  HabitCell,
  HabitGrid,
  MetricTable,
  MonthTabs,
  NotesPanel,
  PeriodSelector,
  ProgressBarRow,
  ProgressRing,
  RankingList,
  StatCard,
  StreakBadge,
} from '#/components/data'
import type { ChecklistItem, Column, HabitRow } from '#/components/data'

import { Button } from '#/components/ui/button'
import { Badge } from '#/components/ui/badge'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Checkbox } from '#/components/ui/checkbox'
import { Switch } from '#/components/ui/switch'
import { Skeleton } from '#/components/ui/skeleton'
import { Separator } from '#/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '#/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Combobox } from '#/components/ui/combobox'
import type { ComboboxOption } from '#/components/ui/combobox'

import { ACCENTS } from '#/lib/accents'
import {
  completionRate,
  daysInMonth,
  formatPercent,
  formatRatio,
  getWeeksOfMonth,
} from '#/lib/format'
import {
  DEMO_MONTH,
  DEMO_YEAR,
  buildDailyPercentages,
  buildDemoRows,
  countStatus,
} from '#/lib/mock-data'

export const Route = createFileRoute('/design-system')({
  component: DesignSystemPage,
  head: () => ({ meta: [{ title: 'Design System · Rastreador de Hábitos' }] }),
})

const SECTIONS = [
  { id: 'principios', label: 'Principios' },
  { id: 'colores', label: 'Colores' },
  { id: 'tipografia', label: 'Tipografía' },
  { id: 'espaciado', label: 'Espaciado y radios' },
  { id: 'botones', label: 'Botones' },
  { id: 'formularios', label: 'Formularios' },
  { id: 'overlays', label: 'Overlays' },
  { id: 'datos', label: 'Componentes de datos' },
  { id: 'estados', label: 'Estados' },
]

const PRINCIPLES = [
  {
    title: 'Claridad',
    body: 'El texto es legible en cualquier tamaño y la jerarquía se construye con tipografía, no con adornos. Cuerpo mínimo de 17 px.',
  },
  {
    title: 'Deferencia',
    body: 'La interfaz cede el protagonismo al contenido: superficies planas, sin marcos decorativos y separadores de un pelo.',
  },
  {
    title: 'Profundidad',
    body: 'La elevación se expresa con capas y materiales translúcidos con desenfoque, nunca con sombras duras.',
  },
]

/**
 * Opciones del Combobox de ejemplo. Con dos grupos y un puñado de días
 * sueltos: la lista es lo bastante larga como para que teclear gane a
 * recorrerla, que es justo el umbral en el que Select deja de servir.
 */
const FREQUENCY_OPTIONS: Array<ComboboxOption> = [
  { value: 'diario', label: 'Todos los días', group: 'Periodicidad' },
  { value: 'laborables', label: 'Solo días laborables', group: 'Periodicidad' },
  { value: 'finde', label: 'Solo fines de semana', group: 'Periodicidad' },
  { value: 'alternos', label: 'Días alternos', group: 'Periodicidad' },
  { value: 'lunes', label: 'Cada lunes', group: 'Un día concreto' },
  { value: 'martes', label: 'Cada martes', group: 'Un día concreto' },
  { value: 'miercoles', label: 'Cada miércoles', group: 'Un día concreto' },
  { value: 'jueves', label: 'Cada jueves', group: 'Un día concreto' },
  { value: 'viernes', label: 'Cada viernes', group: 'Un día concreto' },
  { value: 'sabado', label: 'Cada sábado', group: 'Un día concreto' },
  { value: 'domingo', label: 'Cada domingo', group: 'Un día concreto' },
  {
    value: 'veces-semana',
    label: 'Un número de veces por semana',
    group: 'Personalizada',
  },
  {
    value: 'veces-mes',
    label: 'Un número de veces al mes',
    group: 'Personalizada',
    disabled: true,
  },
]

/**
 * Columnas de la tabla de ejemplo. Las cifras van marcadas como `numeric`:
 * eso las alinea a la derecha y les da ancho tabular.
 */
const HABIT_COLUMNS = (days: number): Array<Column<HabitRow>> => [
  {
    id: 'habito',
    header: 'Hábito',
    cell: (row) => row.habit.name,
  },
  {
    id: 'cumplidos',
    header: 'Cumplidos',
    numeric: true,
    cell: (row) => countStatus(row, 'cumplido'),
  },
  {
    id: 'fallados',
    header: 'Fallados',
    numeric: true,
    cell: (row) => countStatus(row, 'fallado'),
  },
  {
    id: 'porcentaje',
    header: '% del mes',
    numeric: true,
    cell: (row) =>
      formatPercent(completionRate(countStatus(row, 'cumplido'), days), {
        decimals: 0,
      }),
  },
  {
    id: 'meta',
    header: 'Meta',
    numeric: true,
    cell: (row) => row.habit.target ?? '—',
  },
]

/** Los once estilos de la escala de Dynamic Type, en orden descendente. */
const TYPE_SCALE = [
  ['t-large-title', 'Large Title', '34 / 41'],
  ['t-title-1', 'Title 1', '28 / 34'],
  ['t-title-2', 'Title 2', '22 / 28'],
  ['t-title-3', 'Title 3', '20 / 25'],
  ['t-headline', 'Headline', '17 / 22 · semibold'],
  ['t-body', 'Body', '17 / 22'],
  ['t-callout', 'Callout', '16 / 21'],
  ['t-subheadline', 'Subheadline', '15 / 20'],
  ['t-footnote', 'Footnote', '13 / 18'],
  ['t-caption-1', 'Caption 1', '12 / 16'],
  ['t-caption-2', 'Caption 2', '11 / 13'],
] as const

function DesignSystemPage() {
  const [month, setMonth] = useState(DEMO_MONTH)
  const [week, setWeek] = useState<string>(ALL_WEEKS)
  const [frequency, setFrequency] = useState('diario')
  const [objectives, setObjectives] = useState<Array<ChecklistItem>>([
    { id: '1', label: 'Terminar la lectura de un libro', done: true },
    { id: '2', label: 'Cerrar el mes sin saltarme el gimnasio', done: true },
    { id: '3', label: 'Contabilizar mis macros todos los días', done: false },
    { id: '4', label: 'Ahorrar el 20 % de los ingresos', done: false },
  ])

  const rows = useMemo(() => buildDemoRows(DEMO_YEAR, month), [month])
  const days = daysInMonth(DEMO_YEAR, month)
  const weeks = getWeeksOfMonth(DEMO_YEAR, month)
  const daily = useMemo(() => buildDailyPercentages(rows, days), [rows, days])

  const done = rows.reduce((acc, r) => acc + countStatus(r, 'cumplido'), 0)
  const possible = rows.length * days
  const overall = completionRate(done, possible)

  return (
    <AppShell
      userName="Mauricio Triana"
      toolbar={
        <Badge variant="outline" className="hidden sm:inline-flex">
          Etapa 1
        </Badge>
      }
    >
      <PageHeader
        kicker="Referencia interna"
        title="Design System"
        description="Catálogo vivo de tokens y componentes, con las Human Interface Guidelines de Apple traducidas a web. Todo lo que se construya en los cinco módulos sale de aquí."
        actions={
          <Button variant="secondary" size="sm" asChild>
            <a href="#datos">Ir a componentes de datos</a>
          </Button>
        }
      />

      <nav aria-label="Secciones" className="mt-5 flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="rounded-full bg-fill-4 px-3 py-1 t-footnote text-fg-muted transition-colors duration-150 hover:bg-fill-3 hover:text-fg"
          >
            {s.label}
          </a>
        ))}
      </nav>

      {/* ---------------------------------------------------------------- */}
      <Section id="principios" title="Principios">
        <div className="grid gap-4 sm:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <article key={p.title} className="panel p-5">
              <h3 className="t-headline text-fg">{p.title}</h3>
              <p className="mt-1.5 t-subheadline text-fg-muted">{p.body}</p>
            </article>
          ))}
        </div>
      </Section>

      {/* ---------------------------------------------------------------- */}
      <Section id="colores" title="Colores">
        <p className="mb-4 max-w-prose t-subheadline text-fg-muted">
          Todos los componentes consumen estos tokens. Nunca escribas un hex
          dentro de un componente: si falta un color, se añade aquí primero.
        </p>

        <SubTitle>Superficies</SubTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Swatch name="bg" className="bg-bg" hex="#1C1C1E" />
          <Swatch name="surface" className="bg-surface" hex="#2C2C2E" />
          <Swatch name="surface-2" className="bg-surface-2" hex="#3A3A3C" />
          <Swatch name="surface-3" className="bg-surface-3" hex="#48484A" />
          <Swatch name="line" className="bg-line" hex="#38383A" />
        </div>
        <p className="mt-3 t-footnote text-fg-muted">
          Nunca negro puro: el negro absoluto elimina la percepción de capas y
          deja la interfaz sin profundidad.
        </p>

        <SubTitle>Rellenos translúcidos</SubTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Swatch
            name="fill"
            className="bg-fill"
            hex="rgb(120 120 128 / .36)"
          />
          <Swatch
            name="fill-2"
            className="bg-fill-2"
            hex="rgb(120 120 128 / .28)"
          />
          <Swatch
            name="fill-3"
            className="bg-fill-3"
            hex="rgb(118 118 128 / .20)"
          />
          <Swatch
            name="fill-4"
            className="bg-fill-4"
            hex="rgb(116 116 128 / .12)"
          />
        </div>
        <p className="mt-3 t-footnote text-fg-muted">
          Se usan en controles pequeños —campos, insignias, pistas de barras— en
          lugar de un color opaco: al ser translúcidos se adaptan solos a la
          capa que tengan debajo.
        </p>

        <SubTitle>Texto</SubTitle>
        <div className="panel divide-y divide-line">
          <ContrastRow
            token="fg"
            className="text-fg"
            ratio="15,3:1"
            usage="Texto principal"
          />
          <ContrastRow
            token="fg-muted"
            className="text-fg-muted"
            ratio="5,9:1"
            usage="Texto secundario, etiquetas"
          />
          <ContrastRow
            token="fg-subtle"
            className="text-fg-subtle"
            ratio="2,8:1"
            usage="Solo iconos y bordes decorativos — nunca texto"
          />
        </div>

        <SubTitle>Acentos</SubTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Swatch name="teal" className="bg-teal" hex="#64D2FF" dark />
          <Swatch name="coral" className="bg-coral" hex="#FF9F0A" dark />
          <Swatch name="pink" className="bg-pink" hex="#FF375F" dark />
          <Swatch name="amber" className="bg-amber" hex="#FFD60A" dark />
        </div>
        <p className="mt-3 t-footnote text-fg-muted">
          Colores de sistema en su variante oscura. La rueda diferencia las
          semanas del mes: {ACCENTS.join(' → ')}, y vuelve a empezar. El tinte
          del producto es teal.
        </p>

        <SubTitle>Semánticos</SubTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Swatch name="success" className="bg-success" hex="#30D158" dark />
          <Swatch name="warning" className="bg-warning" hex="#FFD60A" dark />
          <Swatch name="danger" className="bg-danger" hex="#FF453A" dark />
          <Swatch
            name="on-accent"
            className="bg-on-accent"
            hex="#00202E"
            note="texto sobre acento"
          />
        </div>
      </Section>

      {/* ---------------------------------------------------------------- */}
      <Section id="tipografia" title="Tipografía">
        <p className="mb-4 max-w-prose t-subheadline text-fg-muted">
          Los once estilos de la escala de Dynamic Type. Se usan por su nombre
          semántico, nunca por un tamaño suelto:{' '}
          <code className="num">t-headline</code>, no{' '}
          <code className="num">text-[17px] font-semibold</code>. Así el día que
          se soporte el tamaño de texto del usuario, se cambia en un solo sitio.
        </p>

        <div className="panel divide-y divide-line">
          {TYPE_SCALE.map(([cls, name, spec]) => (
            <div
              key={cls}
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3"
            >
              <span className={`${cls} min-w-0 truncate text-fg`}>
                Rastrea mejor, logra más
              </span>
              <span className="flex shrink-0 items-baseline gap-3">
                <span className="t-footnote text-fg-muted">{name}</span>
                <span className="num t-caption-1 text-fg-subtle">{spec}</span>
              </span>
            </div>
          ))}
        </div>

        <SubTitle>Cifras</SubTitle>
        <div className="panel p-5">
          <div className="flex flex-wrap items-baseline gap-6">
            <span className="num t-large-title">{formatPercent(overall)}</span>
            <span className="num t-title-2">{formatRatio(done, possible)}</span>
            <span className="num t-subheadline text-fg-muted">
              87,10% · 48,39% · 16,13%
            </span>
          </div>
          <p className="mt-3 t-subheadline text-fg-muted">
            Toda cifra usa la clase <code className="num">num</code>: ancho
            tabular para que las columnas no se muevan al cambiar de valor.
          </p>
        </div>
      </Section>

      {/* ---------------------------------------------------------------- */}
      <Section id="espaciado" title="Espaciado y radios">
        <SubTitle>Retícula de 8 puntos</SubTitle>
        <p className="mb-4 max-w-prose t-subheadline text-fg-muted">
          Los espacios entre bloques son múltiplos de 8. Los valores de 4 y 12
          se reservan a ajustes dentro de un mismo control.
        </p>
        <div className="flex flex-wrap items-end gap-4">
          {[4, 8, 12, 16, 24, 32, 48].map((step) => (
            <div key={step} className="text-center">
              <div
                className="bg-teal-dim"
                style={{ width: step, height: step }}
              />
              <span className="num mt-1 block t-caption-2 text-fg-muted">
                {step}
              </span>
            </div>
          ))}
        </div>

        <SubTitle>Área táctil mínima</SubTitle>
        <div className="panel flex flex-wrap items-center gap-5 p-5">
          <div className="grid size-11 place-content-center rounded-md bg-teal-dim t-caption-2 text-teal">
            44
          </div>
          <p className="min-w-0 flex-1 t-subheadline text-fg-muted">
            Ningún control interactivo baja de 44×44. Cuando el elemento visible
            es más pequeño —el icono de una barra, una casilla— se amplía su
            zona de toque con relleno, no su tamaño aparente.
          </p>
        </div>

        <SubTitle>Radios</SubTitle>
        <div className="flex flex-wrap gap-4">
          {(
            [
              ['sm', 'rounded-sm', '6px'],
              ['md', 'rounded-md', '10px'],
              ['lg', 'rounded-lg', '14px'],
              ['xl', 'rounded-xl', '20px'],
              ['2xl', 'rounded-2xl', '28px'],
              ['full', 'rounded-full', '999px'],
            ] as const
          ).map(([name, cls, size]) => (
            <div key={name} className="text-center">
              <div className={`size-14 bg-surface-2 ${cls}`} />
              <span className="mt-1 block t-caption-2 text-fg-muted">
                {name} · {size}
              </span>
            </div>
          ))}
        </div>

        <SubTitle>Materiales</SubTitle>
        <div className="relative overflow-hidden rounded-lg">
          {/* Contenido de fondo, para que se vea el desenfoque del material. */}
          <div
            aria-hidden="true"
            className="flex h-32 items-center gap-2 bg-linear-to-br from-teal via-pink to-amber p-4"
          />
          <div className="material absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3">
            <span className="t-subheadline text-fg">material</span>
            <span className="t-footnote text-fg-muted">
              barras fijas sobre contenido
            </span>
          </div>
        </div>
      </Section>

      {/* ---------------------------------------------------------------- */}
      <Section id="botones" title="Botones">
        <p className="mb-4 max-w-prose t-subheadline text-fg-muted">
          Una sola acción principal por pantalla. El resto van en relleno
          translúcido o como texto de tinte, que es la forma habitual de las
          acciones secundarias en iOS.
        </p>

        <SubTitle>Variantes</SubTitle>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Guardar</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="outline">Contorno</Button>
          <Button variant="ghost">Fantasma</Button>
          <Button variant="destructive">Eliminar</Button>
          <Button variant="link">Enlace</Button>
        </div>

        <SubTitle>Tamaños y estados</SubTitle>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Pequeño</Button>
          <Button>Normal</Button>
          <Button size="lg">Grande</Button>
          <Button size="icon" aria-label="Añadir hábito">
            <PlusIcon />
          </Button>
          <Button loading>Guardando</Button>
          <Button disabled>Deshabilitado</Button>
          <Button onClick={() => toast.success('Hábito registrado')}>
            Lanzar aviso
          </Button>
        </div>
      </Section>

      {/* ---------------------------------------------------------------- */}
      <Section id="formularios" title="Formularios">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="ds-nombre">Nombre del hábito</Label>
            <Input id="ds-nombre" placeholder="Ir al gimnasio" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ds-meta">Meta mensual</Label>
            <Input
              id="ds-meta"
              type="number"
              defaultValue={20}
              className="num"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ds-recordatorio">Recordatorio</Label>
            <Select defaultValue="ninguno">
              <SelectTrigger id="ds-recordatorio" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ninguno">Sin recordatorio</SelectItem>
                <SelectItem value="manana">Por la mañana (8:00)</SelectItem>
                <SelectItem value="tarde">Por la tarde (18:00)</SelectItem>
                <SelectItem value="noche">Por la noche (21:00)</SelectItem>
              </SelectContent>
            </Select>
            <p className="t-caption-1 text-fg-subtle">
              Select: cuatro opciones, un buscador sobraría.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ds-frecuencia">Frecuencia</Label>
            <Combobox
              id="ds-frecuencia"
              className="w-full"
              options={FREQUENCY_OPTIONS}
              value={frequency}
              onValueChange={setFrequency}
              placeholder="Elige una frecuencia"
              searchPlaceholder="Buscar frecuencia…"
              clearable
            />
            <p className="t-caption-1 text-fg-subtle">
              Combobox: lista larga y agrupada, con buscador.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Checkbox id="ds-check" defaultChecked />
            <Label htmlFor="ds-check" className="cursor-pointer">
              Recordarme cada día
            </Label>
          </div>

          <div className="flex items-center gap-3">
            <Switch id="ds-switch" defaultChecked />
            <Label htmlFor="ds-switch" className="cursor-pointer">
              Contar en el resumen mensual
            </Label>
          </div>

          <div className="sm:col-span-2">
            <NotesPanel
              defaultValue="Este mes toca cerrar el libro y no romper la racha del gimnasio."
              rows={4}
            />
          </div>
        </div>
      </Section>

      {/* ---------------------------------------------------------------- */}
      <Section id="overlays" title="Overlays">
        <div className="flex flex-wrap items-center gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Abrir diálogo</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nuevo hábito</DialogTitle>
                <DialogDescription>
                  Los hábitos se registran a diario y se resumen al cerrar el
                  mes.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <Label htmlFor="ds-dialog-input">Nombre</Label>
                <Input id="ds-dialog-input" placeholder="Leer 10 páginas" />
              </div>
              <DialogFooter>
                <Button variant="ghost">Cancelar</Button>
                <Button>Crear</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Menú</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>Editar</DropdownMenuItem>
              <DropdownMenuItem>Duplicar</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline">Con tooltip</Button>
            </TooltipTrigger>
            <TooltipContent>Aparece tras 200 ms</TooltipContent>
          </Tooltip>
        </div>
      </Section>

      {/* ---------------------------------------------------------------- */}
      <Section id="datos" title="Componentes de datos">
        <SubTitle>MonthTabs</SubTitle>
        <MonthTabs value={month} onValueChange={setMonth} year={DEMO_YEAR} />

        <SubTitle>StatCard</SubTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Progreso general"
            value={formatPercent(overall)}
            caption="Del total de registros posibles"
            icon={TargetIcon}
            delta={4.2}
          />
          <StatCard
            label="Hábitos completados"
            value={formatRatio(done, possible)}
            caption="En el mes en curso"
            icon={CalendarCheck}
          />
          <StatCard
            label="Racha más larga"
            value="12 días"
            caption="Tomar agua"
            icon={TrophyIcon}
            delta={-1.8}
          />
          <StatCard
            label="Ahorro del mes"
            value="$ 1.240.000"
            caption="Módulo de ahorros"
            icon={PiggyBank}
          />
        </div>

        <SubTitle>StreakBadge</SubTitle>
        <div className="flex flex-wrap items-center gap-3">
          <StreakBadge current={12} best={31} />
          <StreakBadge current={3} />
          <StreakBadge current={0} best={18} />
          <StreakBadge current={7} size="sm" />
        </div>

        <SubTitle>DailyBarChart</SubTitle>
        <div className="panel p-4">
          <p className="kicker mb-3">Progreso diario en porcentaje</p>
          <DailyBarChart values={daily} height={72} />
        </div>

        <SubTitle>HabitCell</SubTitle>
        <div className="panel flex flex-wrap items-center gap-6 p-4">
          {(
            [
              ['vacio', 'Vacío'],
              ['cumplido', 'Cumplido'],
              ['fallado', 'Fallado'],
              ['futuro', 'Futuro'],
            ] as const
          ).map(([status, label]) => (
            <div key={status} className="flex flex-col items-center gap-2">
              <HabitCell status={status} label={`Ejemplo: ${label}`} />
              <span className="t-caption-2 text-fg-muted">{label}</span>
            </div>
          ))}
          <Separator orientation="vertical" className="h-10" />
          {ACCENTS.map((accent) => (
            <div key={accent} className="flex flex-col items-center gap-2">
              <HabitCell
                status="vacio"
                accent={accent}
                label={`Acento ${accent}`}
              />
              <span className="t-caption-2 text-fg-muted">{accent}</span>
            </div>
          ))}
        </div>

        <SubTitle>HabitGrid</SubTitle>
        <p className="mb-3 max-w-prose t-subheadline text-fg-muted">
          La columna de hábitos queda fija y el desplazamiento horizontal ocurre
          dentro del bloque. Se navega con las flechas del teclado.
        </p>
        <HabitGrid year={DEMO_YEAR} month={month} rows={rows} />

        <SubTitle>ProgressRing, MetricTable y PeriodSelector</SubTitle>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="panel flex flex-col items-center gap-3 p-5">
            <ProgressRing
              value={overall}
              caption="Progreso general"
              size={150}
            />
            <StreakBadge current={9} best={21} size="sm" />
          </div>

          <div className="panel p-5">
            <PeriodSelector
              weeks={weeks.length}
              value={week}
              onValueChange={setWeek}
              className="mb-4"
            />
            <MetricTable
              rows={[
                {
                  label: '% completado',
                  value: formatPercent(overall),
                },
                {
                  label: 'Completado',
                  value: String(done),
                },
                {
                  label: 'Incompleto',
                  value: String(possible - done),
                },
                {
                  label: 'Total de hábitos',
                  value: String(rows.length),
                  emphasis: true,
                },
              ]}
            />
          </div>

          <div className="panel p-5">
            <p className="kicker mb-3">Progreso general</p>
            <div className="flex flex-col">
              {rows.slice(0, 6).map((row) => (
                <ProgressBarRow
                  key={row.habit.id}
                  label={row.habit.name}
                  done={countStatus(row, 'cumplido')}
                  total={days}
                  target={row.habit.target}
                />
              ))}
            </div>
          </div>
        </div>

        <SubTitle>DataTable</SubTitle>
        <p className="mb-3 max-w-prose t-subheadline text-fg-muted">
          La tabla que comparten los módulos con historial. La paginación va en
          un pie discreto y desaparece sola cuando todo cabe en una página.
        </p>
        <DataTable
          rows={rows}
          columns={HABIT_COLUMNS(days)}
          rowKey={(row) => row.habit.id}
          pageSize={4}
          caption="Resumen por hábito del mes en curso, paginado."
        />

        <SubTitle>RankingList</SubTitle>
        <div className="panel p-5">
          <p className="kicker mb-3">Top 10 de los hábitos más consistentes</p>
          <RankingList
            entries={rows.map((row) => ({
              id: row.habit.id,
              label: row.habit.name,
              value: completionRate(countStatus(row, 'cumplido'), days),
            }))}
            footnote="El porcentaje puede superar el 100 % si se supera la meta propuesta."
          />
        </div>

        <SubTitle>ChecklistCard y NotesPanel</SubTitle>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="panel p-5">
            <p className="kicker mb-3">Objetivos del mes en curso</p>
            <ChecklistCard
              items={objectives}
              placeholderRows={3}
              onToggle={(id) =>
                setObjectives((prev) =>
                  prev.map((o) => (o.id === id ? { ...o, done: !o.done } : o)),
                )
              }
            />
          </div>
          <div className="panel p-5">
            <NotesPanel rows={9} />
          </div>
        </div>
      </Section>

      {/* ---------------------------------------------------------------- */}
      <Section id="estados" title="Estados">
        <Tabs defaultValue="vacio">
          <TabsList>
            <TabsTrigger value="vacio">Vacío</TabsTrigger>
            <TabsTrigger value="carga">Carga</TabsTrigger>
            <TabsTrigger value="error">Error</TabsTrigger>
          </TabsList>

          <TabsContent value="vacio" className="mt-4">
            <EmptyState
              icon={CalendarCheck}
              title="Todavía no tienes hábitos"
              description="Crea el primero y empieza a registrar tu progreso diario."
              action={
                <Button size="sm">
                  <PlusIcon />
                  Crear hábito
                </Button>
              }
            />
          </TabsContent>

          <TabsContent value="carga" className="mt-4">
            <div className="panel space-y-3 p-5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-24 w-full" />
              <div className="grid gap-3 sm:grid-cols-3">
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="error" className="mt-4">
            <EmptyState
              title="No pudimos cargar tus hábitos"
              description="Revisa tu conexión e inténtalo de nuevo."
              action={
                <Button size="sm" variant="outline">
                  Reintentar
                </Button>
              }
              className="border-danger/40"
            />
          </TabsContent>
        </Tabs>
      </Section>
    </AppShell>
  )
}

/* ------------------------------------------------------------------ */
/* Piezas auxiliares, solo para esta página                            */
/* ------------------------------------------------------------------ */

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-20 pt-12">
      <h2 className="mb-4 t-title-2 text-fg">{title}</h2>
      {children}
    </section>
  )
}

function SubTitle({ children }: { children: React.ReactNode }) {
  return <p className="kicker mt-6 mb-3 first:mt-0">{children}</p>
}

function Swatch({
  name,
  className,
  hex,
  dark = false,
  note,
}: {
  name: string
  className: string
  hex: string
  dark?: boolean
  note?: string
}) {
  return (
    <div className="overflow-hidden rounded-md bg-surface">
      {/* Contorno interior: sin él, bg y los rellenos más tenues se funden con
          el fondo de la página y la muestra parece vacía. */}
      <div className={`h-16 ring-1 ring-line ring-inset ${className}`} />
      <div className="px-3 py-2">
        <p className="t-footnote font-medium text-fg">{name}</p>
        <p className="num t-caption-2 text-fg-muted">{hex}</p>
        {note ? <p className="t-caption-2 text-fg-subtle">{note}</p> : null}
        {dark ? (
          <p className="t-caption-2 text-fg-subtle">texto: on-accent</p>
        ) : null}
      </div>
    </div>
  )
}

function ContrastRow({
  token,
  className,
  ratio,
  usage,
}: {
  token: string
  className: string
  ratio: string
  usage: string
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
      <span className={`t-body ${className}`}>
        {token} — El progreso se mide a diario
      </span>
      <span className="flex items-baseline gap-3">
        <span className="num t-footnote text-fg-muted">{ratio}</span>
        <span className="t-footnote text-fg-subtle">{usage}</span>
      </span>
    </div>
  )
}
