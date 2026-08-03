import { formatMonthNames } from '#/lib/format'
import { cn } from '#/lib/utils'

interface MonthTabsProps {
  /** Mes activo, 0-indexado. */
  value: number
  onValueChange: (month: number) => void
  year?: number
  className?: string
}

/**
 * Las pestañas de meses del pie de la plantilla original, resueltas como el
 * control segmentado del sistema: pista de relleno translúcido y una píldora
 * elevada sobre el segmento activo.
 *
 * Es una lista con desplazamiento horizontal propio: en móvil no debe empujar
 * el ancho de la página.
 */
export function MonthTabs({
  value,
  onValueChange,
  year = new Date().getFullYear(),
  className,
}: MonthTabsProps) {
  const months = formatMonthNames(year)

  return (
    <div
      role="tablist"
      aria-label={`Meses de ${year}`}
      className={cn(
        'flex gap-0.5 overflow-x-auto rounded-md bg-fill-4 p-0.5',
        className,
      )}
    >
      {months.map((name, index) => {
        const active = index === value

        return (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(index)}
            className={cn(
              'shrink-0 cursor-pointer rounded-sm px-3 py-1.5 t-footnote font-medium',
              'transition-[background-color,color,transform] duration-200 ease-[var(--ease-spring)] active:scale-95',
              active
                ? 'bg-surface-2 text-fg shadow-sm'
                : 'text-fg-muted hover:text-fg',
            )}
          >
            {name}
          </button>
        )
      })}
    </div>
  )
}
