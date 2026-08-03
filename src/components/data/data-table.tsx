import { useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

export interface Column<T> {
  id: string
  header: string
  /** Alinea a la derecha y usa ancho tabular. Para cifras. */
  numeric?: boolean
  cell: (row: T) => ReactNode
}

interface DataTableProps<T> {
  columns: Array<Column<T>>
  rows: Array<T>
  rowKey: (row: T) => string
  /** Filas por página. */
  pageSize?: number
  /** Descripción de la tabla para lectores de pantalla. */
  caption: string
  emptyMessage?: string
  className?: string
}

/**
 * Tabla paginada genérica.
 *
 * Es la que comparten los módulos con historial —movimientos de ahorro,
 * comidas, series de entrenamiento—: una tabla nueva por módulo acabaría con
 * cinco paginaciones distintas.
 *
 * Sigue la forma de las listas del sistema: filas de 44 pt separadas por
 * hairlines, sin líneas verticales, y la paginación en un pie discreto que
 * desaparece cuando sobra. La página se recorta al renderizar en lugar de
 * sincronizarse con un efecto, para que no haya un fotograma fuera de rango
 * cuando las filas cambian por debajo.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  pageSize = 10,
  caption,
  emptyMessage = 'No hay registros todavía.',
  className,
}: DataTableProps<T>) {
  const [requestedPage, setRequestedPage] = useState(1)

  const lastPage = Math.max(1, Math.ceil(rows.length / pageSize))
  const page = Math.min(requestedPage, lastPage)
  const start = (page - 1) * pageSize
  const visible = rows.slice(start, start + pageSize)

  return (
    <div className={cn('panel overflow-hidden', className)}>
      {/* `relative` mantiene el `caption` sr-only —absoluto— dentro del
          contenedor de scroll; ver la nota de HabitGrid. */}
      <div className="relative overflow-x-auto">
        <table className="w-full">
          <caption className="sr-only">{caption}</caption>

          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className={cn(
                    'kicker border-b border-line px-4 py-2.5 whitespace-nowrap',
                    column.numeric ? 'text-right' : 'text-left',
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center t-subheadline text-fg-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr
                  key={rowKey(row)}
                  className="transition-colors duration-150 hover:bg-fill-4"
                >
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(
                        'h-11 border-b border-line px-4 t-subheadline text-fg',
                        column.numeric ? 'num text-right' : 'text-left',
                      )}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* El pie sólo aparece cuando hay más de una página: un control que no
          lleva a ninguna parte es ruido. */}
      {lastPage > 1 ? (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <p aria-live="polite" className="t-footnote text-fg-muted">
            <span className="num">{start + 1}</span>–
            <span className="num">{start + visible.length}</span> de{' '}
            <span className="num">{rows.length}</span>
          </p>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Página anterior"
              disabled={page === 1}
              onClick={() => setRequestedPage(page - 1)}
            >
              <ChevronLeftIcon />
            </Button>
            <span className="num min-w-16 text-center t-footnote text-fg-muted">
              {page} / {lastPage}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Página siguiente"
              disabled={page === lastPage}
              onClick={() => setRequestedPage(page + 1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
