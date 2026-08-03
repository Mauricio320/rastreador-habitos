import * as React from 'react'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { Loader2Icon } from 'lucide-react'

import { cn } from '#/lib/utils.ts'

/**
 * Botones al estilo de los controles de iOS: relleno de tinte para la acción
 * principal, texto de tinte sin caja para las secundarias, y una respuesta al
 * pulsar que hunde ligeramente el control con la curva de muelle del sistema.
 */
const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
    'transition-[background-color,color,transform,opacity] duration-150 ease-[var(--ease-spring)]',
    'active:scale-[0.97] outline-none focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-offset-2',
    'disabled:pointer-events-none disabled:opacity-40 aria-invalid:outline-destructive',
  ],
  {
    variants: {
      variant: {
        // Acción principal: relleno de tinte con texto oscuro legible.
        default: 'bg-primary text-primary-foreground hover:bg-primary/85',
        destructive: 'bg-destructive text-white hover:bg-destructive/85',
        // Relleno translúcido: se apoya en la capa que tenga debajo.
        secondary: 'bg-fill-3 text-fg hover:bg-fill-2',
        outline:
          'border border-line-strong bg-transparent text-fg hover:bg-fill-4',
        // Botón de texto: en iOS la mayoría de acciones son solo tinte.
        ghost: 'text-primary hover:bg-fill-4',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        // 44 pt es el área táctil mínima de la HIG; el tamaño grande la cumple
        // por sí solo y el resto se reserva a barras y filas densas.
        default: 'h-9 px-4 t-subheadline font-medium has-[>svg]:px-3.5',
        xs: "h-7 gap-1 rounded-sm px-2.5 t-caption-1 font-medium has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: 'h-8 rounded-sm px-3 t-footnote font-medium has-[>svg]:px-2.5',
        lg: 'h-11 rounded-lg px-6 t-headline has-[>svg]:px-5',
        icon: 'size-9',
        'icon-xs': "size-7 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
        'icon-sm': 'size-8 rounded-sm',
        'icon-lg': 'size-11 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  loading = false,
  children,
  disabled,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Muestra un spinner y bloquea el botón mientras dura una acción asíncrona. */
    loading?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {/* Con asChild, Slot exige exactamente un hijo: no envolvemos ni
          añadimos el spinner. El estado de carga se usa en botones reales. */}
      {asChild ? (
        children
      ) : (
        <>
          {loading ? <Loader2Icon className="animate-spin" /> : null}
          {children}
        </>
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
