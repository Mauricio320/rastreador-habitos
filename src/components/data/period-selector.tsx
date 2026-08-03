import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { cn } from '#/lib/utils'

export const ALL_WEEKS = 'todas'

interface PeriodSelectorProps {
  /** Número de semanas del mes. */
  weeks: number
  /** Semana seleccionada (1-indexada) o ALL_WEEKS. */
  value: string
  onValueChange: (value: string) => void
  label?: string
  className?: string
}

/**
 * El desplegable "Selecciona una semana / Todas" del resumen.
 */
export function PeriodSelector({
  weeks,
  value,
  onValueChange,
  label = 'Selecciona una semana',
  className,
}: PeriodSelectorProps) {
  return (
    // `flex-wrap`: la etiqueta no parte y el desplegable tiene ancho fijo, así
    // que sin permitir el salto de línea el bloque impone un ancho mínimo de
    // ~322 px y desborda la tarjeta en pantallas estrechas.
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className="kicker whitespace-nowrap">{label}</span>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger
          size="sm"
          className="w-32 cursor-pointer"
          aria-label={label}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_WEEKS}>Todas</SelectItem>
          {Array.from({ length: weeks }, (_, i) => (
            <SelectItem key={i + 1} value={String(i + 1)}>
              Semana {i + 1}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
