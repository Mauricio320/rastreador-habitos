'use client'

import * as React from 'react'
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from 'lucide-react'

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import { cn } from '#/lib/utils'

export interface ComboboxOption {
  value: string
  label: string
  disabled?: boolean
  /** Encabezado bajo el que se agrupa la opción. */
  group?: string
}

interface ComboboxProps {
  options: Array<ComboboxOption>
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  /** Permite vaciar la selección desde el propio campo de búsqueda. */
  clearable?: boolean
  size?: 'sm' | 'default'
  id?: string
  disabled?: boolean
  className?: string
  /** Ancho del desplegable. Por defecto, el del disparador. */
  contentClassName?: string
}

/**
 * Desplegable con buscador.
 *
 * Es el reemplazo de Select cuando la lista es larga: a partir de unas siete
 * opciones, encontrar una a base de recorrer la lista cuesta más que teclear
 * dos letras. Por debajo de eso el buscador estorba y se usa Select.
 *
 * No usa Select de Radix por debajo: su listbox no admite un campo de texto
 * dentro. Se arma sobre Popover con los roles ARIA del patrón combobox, así
 * que el foco se queda en el campo de búsqueda y la lista se recorre con las
 * flechas mientras `aria-activedescendant` va anunciando la opción activa.
 */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = 'Selecciona una opción',
  searchPlaceholder = 'Buscar…',
  emptyMessage = 'Sin resultados',
  clearable = false,
  size = 'default',
  id,
  disabled,
  className,
  contentClassName,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [activeIndex, setActiveIndex] = React.useState(0)

  const listboxId = React.useId()
  const listRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const selected = options.find((option) => option.value === value)

  const matches = React.useMemo(() => {
    const needle = normalize(query)
    if (!needle) return options
    return options.filter((option) => normalize(option.label).includes(needle))
  }, [options, query])

  /** Índices navegables: las opciones deshabilitadas se saltan. */
  const selectable = matches.filter((option) => !option.disabled)
  const active = selectable[Math.min(activeIndex, selectable.length - 1)]

  function commit(option: ComboboxOption) {
    if (option.disabled) return
    onValueChange?.(option.value)
    setOpen(false)
  }

  function move(delta: number) {
    if (selectable.length === 0) return
    setActiveIndex((current) => {
      const next = current + delta
      if (next < 0) return selectable.length - 1
      if (next > selectable.length - 1) return 0
      return next
    })
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        move(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        move(-1)
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(0)
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(selectable.length - 1)
        break
      case 'Enter':
        if (active) {
          event.preventDefault()
          commit(active)
        }
        break
      default:
        break
    }
  }

  // Mantiene a la vista la opción activa al recorrer la lista con el teclado.
  React.useEffect(() => {
    if (!open || !active) return
    listRef.current
      ?.querySelector(`[data-value="${CSS.escape(active.value)}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        // Cada apertura empieza limpia y posada sobre lo ya seleccionado.
        if (next) {
          setQuery('')
          const index = selectable.findIndex((o) => o.value === value)
          setActiveIndex(index === -1 ? 0 : index)
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          disabled={disabled}
          data-size={size}
          data-placeholder={selected ? undefined : ''}
          className={cn(
            'flex w-fit cursor-pointer items-center justify-between gap-1.5 rounded-md border border-transparent bg-fill-4 px-3 t-subheadline whitespace-nowrap text-fg',
            'transition-colors duration-150 outline-none hover:bg-fill-3',
            'focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-40',
            'data-[size=default]:h-11 data-[size=sm]:h-8',
            className,
          )}
        >
          <span className={cn('truncate', !selected && 'text-fg-subtle')}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronDownIcon
            className="size-4 shrink-0 text-fg-subtle"
            aria-hidden="true"
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={4}
        className={cn(
          'w-(--radix-popover-trigger-width) min-w-56 overflow-hidden rounded-md border-0 bg-popover p-0 shadow-xl',
          contentClassName,
        )}
        // El foco vive en el campo de búsqueda mientras el desplegable esté
        // abierto: escribir y navegar son la misma interacción.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          inputRef.current?.focus()
        }}
      >
        {/* Campo de búsqueda al estilo del sistema: lupa a la izquierda,
            relleno translúcido y botón para vaciar cuando hay texto. */}
        <div className="flex items-center gap-2 border-b border-line px-3 py-2">
          <SearchIcon
            className="size-4 shrink-0 text-fg-subtle"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              active ? `${listboxId}-${active.value}` : undefined
            }
            value={query}
            placeholder={searchPlaceholder}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={handleKeyDown}
            className="h-7 min-w-0 flex-1 bg-transparent t-subheadline text-fg outline-none placeholder:text-fg-subtle"
          />
          {query ? (
            <button
              type="button"
              aria-label="Borrar búsqueda"
              onClick={() => {
                setQuery('')
                setActiveIndex(0)
              }}
              className="grid size-5 shrink-0 cursor-pointer place-content-center rounded-full bg-fill-3 text-fg-muted transition-colors duration-150 hover:bg-fill-2 hover:text-fg"
            >
              <XIcon className="size-3" strokeWidth={2.5} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={placeholder}
          className="max-h-64 overflow-y-auto p-1"
        >
          {matches.length === 0 ? (
            <p className="px-3 py-6 text-center t-footnote text-fg-muted">
              {emptyMessage}
            </p>
          ) : (
            groupOf(matches).map(([group, items]) => (
              <React.Fragment key={group ?? '—'}>
                {group ? (
                  <p className="px-2 pt-2 pb-1 t-caption-1 text-fg-muted">
                    {group}
                  </p>
                ) : null}
                {items.map((option) => {
                  const isSelected = option.value === value
                  const isActive = active?.value === option.value

                  return (
                    <div
                      key={option.value}
                      id={`${listboxId}-${option.value}`}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={option.disabled}
                      data-value={option.value}
                      onClick={() => commit(option)}
                      onPointerMove={() => {
                        if (option.disabled) return
                        const index = selectable.findIndex(
                          (o) => o.value === option.value,
                        )
                        if (index !== -1) setActiveIndex(index)
                      }}
                      className={cn(
                        'flex min-h-9 items-center gap-2 rounded-sm px-2 t-subheadline text-fg select-none',
                        option.disabled
                          ? 'pointer-events-none opacity-40'
                          : 'cursor-pointer',
                        isActive && 'bg-fill-3',
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {option.label}
                      </span>
                      {isSelected ? (
                        <CheckIcon
                          className="size-4 shrink-0 text-primary"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                  )
                })}
              </React.Fragment>
            ))
          )}
        </div>

        {clearable && selected ? (
          <div className="border-t border-line p-1">
            <button
              type="button"
              onClick={() => {
                onValueChange?.('')
                setOpen(false)
              }}
              className="flex min-h-9 w-full cursor-pointer items-center rounded-sm px-2 t-subheadline text-primary transition-colors duration-150 hover:bg-fill-4"
            >
              Quitar selección
            </button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

/** Sin acentos ni mayúsculas: "sabado" debe encontrar "Sábado". */
function normalize(text: string): string {
  // NFD separa la vocal de su tilde; el rango borra las marcas combinantes.
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** Agrupa conservando el orden de aparición de cada grupo. */
function groupOf(
  options: Array<ComboboxOption>,
): Array<[string | undefined, Array<ComboboxOption>]> {
  const groups = new Map<string | undefined, Array<ComboboxOption>>()

  for (const option of options) {
    const current = groups.get(option.group)
    if (current) current.push(option)
    else groups.set(option.group, [option])
  }

  return [...groups.entries()]
}
