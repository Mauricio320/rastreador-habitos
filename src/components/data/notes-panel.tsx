import { useId } from 'react'

import { Textarea } from '#/components/ui/textarea'
import { cn } from '#/lib/utils'

interface NotesPanelProps {
  label?: string
  value?: string
  defaultValue?: string
  placeholder?: string
  onChange?: (value: string) => void
  rows?: number
  className?: string
}

/**
 * El panel de notas libres del mes.
 */
export function NotesPanel({
  label = 'Notas',
  value,
  defaultValue,
  placeholder = 'Escribe aquí lo que quieras recordar de este mes…',
  onChange,
  rows = 8,
  className,
}: NotesPanelProps) {
  const id = useId()

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="kicker">
        {label}
      </label>
      <Textarea
        id={id}
        rows={rows}
        value={value}
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={(event) => onChange?.(event.target.value)}
        className="resize-y"
      />
    </div>
  )
}
