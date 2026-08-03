import { useRef } from 'react'
import type { KeyboardEvent } from 'react'

import { HabitCell } from './habit-cell'
import type { HabitRow, HabitStatus } from './types'
import { accentForWeek, accentText } from '#/lib/accents'
import {
  WEEKDAY_INITIALS,
  WEEKDAY_NAMES,
  formatMonthName,
  getWeeksOfMonth,
  isSameDay,
} from '#/lib/format'
import { cn } from '#/lib/utils'

interface HabitGridProps {
  year: number
  /** 0-indexado, igual que Date. */
  month: number
  rows: Array<HabitRow>
  onToggle?: (habitId: string, day: number) => void
  className?: string
}

/**
 * La matriz de hábitos × días del mes.
 *
 * El scroll horizontal ocurre aquí dentro y nunca en el body: la columna con
 * el nombre del hábito queda fija a la izquierda mientras los días se
 * desplazan. Es navegable con las flechas del teclado.
 */
export function HabitGrid({
  year,
  month,
  rows,
  onToggle,
  className,
}: HabitGridProps) {
  const gridRef = useRef<HTMLTableElement>(null)
  const weeks = getWeeksOfMonth(year, month)
  const today = new Date()
  const monthName = formatMonthName(month, year)

  function handleKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
    if (!keys.includes(event.key)) return

    const target = event.target as HTMLElement
    const rowIndex = Number(target.dataset.row)
    const colIndex = Number(target.dataset.col)
    if (Number.isNaN(rowIndex) || Number.isNaN(colIndex)) return

    event.preventDefault()

    const deltas: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    }
    const [dr, dc] = deltas[event.key]
    const next = gridRef.current?.querySelector<HTMLElement>(
      `[data-row="${rowIndex + dr}"][data-col="${colIndex + dc}"]`,
    )
    next?.focus()
  }

  return (
    // `relative` no es decorativo: las etiquetas `sr-only` son `position:
    // absolute` y, sin un ancestro posicionado, su bloque contenedor pasa a ser
    // el viewport. Al vivir dentro de una tabla más ancha que la pantalla, se
    // escapaban del contenedor de scroll y estiraban el ancho del documento
    // hasta el ancho de la tabla, lo que rompía el encuadre en móvil.
    <div
      className={cn(
        'panel relative overflow-x-auto overflow-y-hidden',
        className,
      )}
    >
      <table
        ref={gridRef}
        onKeyDown={handleKeyDown}
        className="w-max border-separate border-spacing-0"
      >
        <caption className="sr-only">
          Seguimiento de hábitos de {monthName} de {year}. Use las flechas del
          teclado para moverse entre días y la barra espaciadora para marcar.
        </caption>

        <thead>
          {/* Fila 1 — agrupación por semanas */}
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-10 min-w-52 border-b border-line bg-surface px-4 py-2.5 text-left"
            >
              <span className="kicker">Hábitos diarios</span>
            </th>
            {weeks.map((week) => (
              <th
                key={week.index}
                scope="colgroup"
                colSpan={week.days.length}
                className={cn(
                  'border-b border-line px-2 py-2.5 text-center t-caption-2 font-semibold tracking-[0.06em] uppercase',
                  accentText[accentForWeek(week.index - 1)],
                )}
              >
                {week.label}
              </th>
            ))}
          </tr>

          {/* Fila 2 — inicial del día y número */}
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-10 border-b border-line bg-surface px-4 py-1.5 text-left"
            >
              <span className="sr-only">Nombre del hábito</span>
            </th>
            {weeks.flatMap((week) =>
              week.days.map((d) => {
                const isToday = isSameDay(d.date, today)

                return (
                  <th
                    key={`${week.index}-${d.day}`}
                    scope="col"
                    className={cn(
                      'border-b border-line px-1 py-1.5 text-center font-normal',
                      isToday && 'bg-fill-4',
                    )}
                  >
                    <span className="sr-only">
                      {WEEKDAY_NAMES[d.weekday]} {d.day}
                    </span>
                    <span
                      aria-hidden="true"
                      className="block t-caption-2 text-fg-subtle"
                    >
                      {WEEKDAY_INITIALS[d.weekday]}
                    </span>
                    {/* El día en curso se marca con una píldora de tinte, el
                        mismo indicador que usa el calendario del sistema. */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'num mx-auto mt-0.5 grid size-5 place-content-center rounded-full text-[11px] leading-none',
                        isToday
                          ? 'bg-primary font-semibold text-on-accent'
                          : 'text-fg-muted',
                      )}
                    >
                      {d.day}
                    </span>
                  </th>
                )
              }),
            )}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, rowIndex) => {
            let colIndex = -1

            return (
              <tr key={row.habit.id} className="group">
                <th
                  scope="row"
                  className="sticky left-0 z-10 border-b border-line bg-surface px-4 py-1.5 text-left t-subheadline font-normal text-fg group-last:border-0 group-hover:bg-surface-2"
                >
                  <span className="block max-w-52 truncate">
                    {row.habit.name}
                  </span>
                </th>

                {weeks.flatMap((week) =>
                  week.days.map((d) => {
                    colIndex++
                    const status: HabitStatus = row.records[d.day] ?? 'vacio'
                    const accent = accentForWeek(week.index - 1)

                    return (
                      <td
                        key={`${row.habit.id}-${d.day}`}
                        className={cn(
                          'border-b border-line px-1 py-1 text-center group-last:border-0',
                          isSameDay(d.date, today) && 'bg-fill-4',
                        )}
                      >
                        <HabitCell
                          status={status}
                          accent={accent}
                          isToday={isSameDay(d.date, today)}
                          label={`${row.habit.name}, ${WEEKDAY_NAMES[d.weekday]} ${d.day} de ${monthName}, ${STATUS_LABEL[status]}`}
                          onToggle={
                            onToggle
                              ? () => onToggle(row.habit.id, d.day)
                              : undefined
                          }
                          // Coordenadas para la navegación con flechas.
                          {...{
                            'data-row': rowIndex,
                            'data-col': colIndex,
                          }}
                        />
                      </td>
                    )
                  }),
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

const STATUS_LABEL: Record<HabitStatus, string> = {
  vacio: 'sin marcar',
  cumplido: 'cumplido',
  fallado: 'no cumplido',
  futuro: 'día futuro',
}
