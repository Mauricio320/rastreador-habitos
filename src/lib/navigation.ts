import {
  CalendarCheck,
  Dumbbell,
  Flame,
  PiggyBank,
  UtensilsCrossed,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/**
 * Los cinco módulos del producto.
 *
 * Están declarados desde la primera etapa a propósito: fijar aquí la
 * navegación es lo que obliga a que cada módulo nuevo entre reutilizando el
 * mismo layout en lugar de inventarse el suyo.
 */
export interface ModuleItem {
  id: string
  label: string
  description: string
  to: string
  icon: LucideIcon
  /** Los módulos aún no construidos se muestran deshabilitados. */
  available: boolean
}

export const MODULES: Array<ModuleItem> = [
  {
    id: 'habitos',
    label: 'Hábitos',
    description: 'Registro diario y progreso mensual',
    to: '/app/habitos',
    icon: CalendarCheck,
    available: true,
  },
  {
    id: 'retos',
    label: 'Retos',
    description: 'Retos mensuales y objetivos',
    to: '/app/retos',
    icon: Flame,
    available: true,
  },
  {
    id: 'ahorros',
    label: 'Ahorros',
    description: 'Planificador de ahorro',
    to: '/app/ahorros',
    icon: PiggyBank,
    available: true,
  },
  {
    id: 'alimentacion',
    label: 'Alimentación',
    description: 'Planificador de comidas y macros',
    to: '/app/alimentacion',
    icon: UtensilsCrossed,
    available: true,
  },
  {
    id: 'entrenamientos',
    label: 'Entrenamientos',
    description: 'Rutinas y seguimiento',
    to: '/app/entrenamientos',
    icon: Dumbbell,
    available: true,
  },
]
