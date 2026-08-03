import { useState } from 'react'
import {
  Link,
  createFileRoute,
  redirect,
  useNavigate,
} from '@tanstack/react-router'

import { PublicHeader } from '#/components/layout/public-header'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { authClient } from '#/lib/auth-client'
import { getSession } from '#/lib/auth.functions'

export const Route = createFileRoute('/iniciar-sesion')({
  // Ya con sesión, no tiene sentido volver a mostrar el formulario.
  beforeLoad: async () => {
    const session = await getSession()
    if (session) throw redirect({ to: '/app/habitos' })
  },
  head: () => ({ meta: [{ title: 'Iniciar sesión · Rastreador de Hábitos' }] }),
  component: IniciarSesionPage,
})

function IniciarSesionPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setCargando(true)

    await authClient.signIn.email(
      { email, password },
      {
        onSuccess: () => {
          void navigate({ to: '/app/habitos' })
        },
        onError: (ctx) => {
          setError(
            ctx.error.status === 401
              ? 'Correo o contraseña incorrectos.'
              : 'No se pudo iniciar sesión. Inténtalo de nuevo.',
          )
          setCargando(false)
        },
      },
    )
  }

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader conSesion={false} />

      <main className="mx-auto flex max-w-sm flex-col px-4 py-16 sm:py-24">
        <p className="kicker mb-2">Bienvenido de nuevo</p>
        <h1 className="t-title-1 text-fg">Iniciar sesión</h1>

        <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="email">Correo</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {error ? <p className="t-footnote text-danger">{error}</p> : null}

          <Button type="submit" size="lg" loading={cargando} className="mt-2">
            Iniciar sesión
          </Button>
        </form>

        <p className="mt-6 t-footnote text-fg-muted">
          ¿No tienes cuenta?{' '}
          <Link
            to="/crear-cuenta"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Crea una gratis
          </Link>
        </p>
      </main>
    </div>
  )
}
