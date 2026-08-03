# Rastreador de Hábitos

SaaS de seguimiento de hábitos inspirado en la plantilla de Excel/Google Sheets:
matriz de hábitos por día, progreso mensual, ranking de constancia, objetivos y
notas. El rastreador es el núcleo; el producto incluye además los módulos de
Retos, Ahorros, Alimentación y Entrenamientos.

**Estado: etapa 1 — sistema de diseño.** No hay lógica de negocio todavía.

## Stack

- **TanStack Start** (React 19 + Vite) — rutas por archivos, SSR, server functions
- **TanStack Query** — estado de servidor en cliente
- **Tailwind CSS v4** + **shadcn/ui** re-tematizado
- **Prisma** + **Neon** (PostgreSQL)
- **Better Auth** — sesiones, con adaptador de Prisma

## Puesta en marcha

```bash
pnpm install
cp .env.example .env.local   # rellena DATABASE_URL y BETTER_AUTH_SECRET
pnpm db:generate
pnpm dev                     # http://localhost:3000
```

Genera el secreto de autenticación con `pnpm dlx @better-auth/cli secret`.

Cuando tengas la base de Neon creada, aplica el esquema:

```bash
pnpm db:migrate
```

## Rutas

| Ruta             | Qué es                                                            |
| ---------------- | ----------------------------------------------------------------- |
| `/`              | Landing pública                                                   |
| `/design-system` | Catálogo de tokens y componentes — el entregable de esta etapa    |
| `/app/*`         | Producto autenticado (vacío por ahora; el layout ya exige sesión) |

## Comandos

| Comando                                     | Qué hace                                           |
| ------------------------------------------- | -------------------------------------------------- |
| `pnpm dev`                                  | Servidor de desarrollo                             |
| `pnpm build`                                | Construye el artefacto de despliegue en `.output/` |
| `pnpm lint` / `pnpm format`                 | ESLint · Prettier + autofix                        |
| `pnpm db:generate`                          | Genera el cliente de Prisma                        |
| `pnpm db:migrate` / `db:push` / `db:studio` | Migraciones y explorador de la base                |

## Documentación

- [`docs/design-system.md`](docs/design-system.md) — tokens, componentes y las
  reglas que mantienen los cinco módulos consistentes. **Léelo antes de añadir
  interfaz nueva.**

## Notas del entorno

El adaptador de Nitro solo se aplica en `build` (ver `vite.config.ts`): su
worker de desarrollo se cuelga en Windows con `transport invoke timed out …
getBuiltins` y devuelve 500 en toda petición. En desarrollo se usa el servidor
propio de TanStack Start.
