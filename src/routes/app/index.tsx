import { createFileRoute, redirect } from '@tanstack/react-router'

/** /app todavía no tiene una vista propia: el único módulo construido es Hábitos. */
export const Route = createFileRoute('/app/')({
  beforeLoad: () => {
    throw redirect({ to: '/app/habitos' })
  },
})
