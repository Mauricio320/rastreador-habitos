import * as React from 'react'

import { cn } from '#/lib/utils.ts'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex field-sizing-content min-h-16 w-full rounded-md border border-transparent bg-fill-4 px-3.5 py-2.5 t-body text-fg',
        'transition-[background-color,border-color] duration-150 outline-none placeholder:text-fg-subtle',
        'focus-visible:border-ring focus-visible:bg-fill-3 focus-visible:outline-3 focus-visible:outline-ring/50 focus-visible:outline-offset-0',
        'disabled:cursor-not-allowed disabled:opacity-40 aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
