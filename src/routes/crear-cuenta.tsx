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

export const Route = createFileRoute('/crear-cuenta')({
  beforeLoad: async () => {
    const session = await getSession()
    if (session) throw redirect({ to: '/app/habitos' })
  },
  head: () => ({ meta: [{ title: 'Crear cuenta · Rastreador de Hábitos' }] }),
  component: CrearCuentaPage,
})

function CrearCuentaPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setCargando(true)

    await authClient.signUp.email(
      { name, email, password },
      {
        onSuccess: () => {
          void navigate({ to: '/app/habitos' })
        },
        onError: (ctx) => {
          setError(
            ctx.error.status === 422
              ? 'Ya existe una cuenta con ese correo.'
              : 'No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo.',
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
        <p className="kicker mb-2">Empieza gratis</p>
        <h1 className="t-title-1 text-fg">Crear cuenta</h1>
        <p className="mt-2 t-subheadline text-fg-muted">
          Sin tarjeta de crédito. Los cinco módulos, con el plan Free.
        </p>

        <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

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
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <p className="t-caption-1 text-fg-subtle">Mínimo 8 caracteres.</p>
          </div>

          {error ? <p className="t-footnote text-danger">{error}</p> : null}

          <Button type="submit" size="lg" loading={cargando} className="mt-2">
            Crear cuenta
          </Button>
        </form>

        <p className="mt-6 t-footnote text-fg-muted">
          ¿Ya tienes cuenta?{' '}
          <Link
            to="/iniciar-sesion"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Inicia sesión
          </Link>
        </p>
      </main>
    </div>
  )
}
