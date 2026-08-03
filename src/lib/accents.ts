/**
 * Acentos del sistema.
 *
 * La plantilla original colorea cada semana del mes de forma distinta. Eso no
 * es decoración: es lo que permite ubicarse de un vistazo en una matriz de 31
 * columnas. Aquí se centraliza para que todos los módulos usen la misma rueda.
 *
 * Tailwind no puede generar clases a partir de strings dinámicos, así que los
 * mapas de clases se escriben completos y se indexan por acento.
 */

export const ACCENTS = ['teal', 'coral', 'pink', 'amber'] as const

export type Accent = (typeof ACCENTS)[number]

/** Rueda de acentos por semana del mes. Se repite a partir de la quinta. */
export function accentForWeek(weekIndex: number): Accent {
  return ACCENTS[weekIndex % ACCENTS.length]
}

/** Texto en el color del acento. */
export const accentText: Record<Accent, string> = {
  teal: 'text-teal',
  coral: 'text-coral',
  pink: 'text-pink',
  amber: 'text-amber',
}

/** Borde en el color del acento. */
export const accentBorder: Record<Accent, string> = {
  teal: 'border-teal',
  coral: 'border-coral',
  pink: 'border-pink',
  amber: 'border-amber',
}

/** Borde tenue, para celdas sin marcar. */
export const accentBorderDim: Record<Accent, string> = {
  teal: 'border-teal/40',
  coral: 'border-coral/40',
  pink: 'border-pink/40',
  amber: 'border-amber/40',
}

/** Relleno sólido del acento. */
export const accentBg: Record<Accent, string> = {
  teal: 'bg-teal',
  coral: 'bg-coral',
  pink: 'bg-pink',
  amber: 'bg-amber',
}

/** Relleno tenue, para fondos de barra y estados hover. */
export const accentBgDim: Record<Accent, string> = {
  teal: 'bg-teal/15',
  coral: 'bg-coral/15',
  pink: 'bg-pink/15',
  amber: 'bg-amber/15',
}

/** Anillo de foco en el color del acento. */
export const accentRing: Record<Accent, string> = {
  teal: 'focus-visible:outline-teal',
  coral: 'focus-visible:outline-coral',
  pink: 'focus-visible:outline-pink',
  amber: 'focus-visible:outline-amber',
}

/**
 * Color de texto legible sobre el relleno sólido del acento.
 * Todos los acentos son claros, así que el texto va oscuro.
 */
export const accentForeground = 'text-on-accent'
