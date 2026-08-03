import * as React from 'react'

import { cn } from '#/lib/utils.ts'

/**
 * Campo de texto sobre relleno translúcido, sin contorno: la caja se distingue
 * por el color, no por un marco. Mantiene 17 px de cuerpo — por debajo de eso
 * Safari amplía la página sola al enfocar el campo en iOS.
 */
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-11 w-full min-w-0 rounded-md border border-transparent bg-fill-4 px-3.5 t-body text-fg',
        'transition-[background-color,border-color] duration-150 outline-none',
        'selection:bg-primary selection:text-primary-foreground placeholder:text-fg-subtle',
        'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:t-subheadline file:font-medium file:text-fg',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40',
        'focus-visible:border-ring focus-visible:bg-fill-3 focus-visible:outline-3 focus-visible:outline-ring/50 focus-visible:outline-offset-0',
        'aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
