'use client'

import * as React from 'react'
import { Switch as SwitchPrimitive } from 'radix-ui'

import { cn } from '#/lib/utils.ts'

/**
 * Interruptor del sistema: 51×31 con pulgar blanco y pista verde al activarse.
 *
 * El verde es deliberado y no sigue el tinte del producto — en iOS el switch
 * encendido es siempre verde, y romper esa asociación cuesta más de lo que
 * aporta la coherencia cromática.
 */
function Switch({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: 'sm' | 'default'
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        'peer group/switch inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5',
        'transition-colors duration-200 ease-[var(--ease-spring)]',
        'outline-none focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-40',
        'data-[size=default]:h-[31px] data-[size=default]:w-[51px]',
        'data-[size=sm]:h-6 data-[size=sm]:w-10',
        'data-[state=checked]:bg-success data-[state=unchecked]:bg-fill',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          'pointer-events-none block rounded-full bg-white shadow-sm ring-0',
          'transition-transform duration-200 ease-[var(--ease-spring)]',
          'group-data-[size=default]/switch:size-[27px] group-data-[size=sm]/switch:size-5',
          'data-[state=unchecked]:translate-x-0',
          'group-data-[size=default]/switch:data-[state=checked]:translate-x-5',
          'group-data-[size=sm]/switch:data-[state=checked]:translate-x-4',
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
