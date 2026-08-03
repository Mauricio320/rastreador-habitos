# Rastreador de Hábitos

SaaS de seguimiento de hábitos con cinco módulos: Hábitos, Retos, Ahorros,
Alimentación y Entrenamientos. TanStack Start · React 19 · Tailwind v4 ·
shadcn/ui · Prisma sobre Neon · Better Auth.

## Design system — reglas de uso

El sistema visual es una traducción a web de las **Human Interface Guidelines de
Apple**. La referencia completa está en `docs/design-system.md` y el catálogo
vivo en la ruta `/design-system`. **Léelos antes de escribir interfaz.**

Lo que no se negocia:

1. **Nunca un valor literal en un componente.** Ni color, ni tamaño de fuente,
   ni radio. Todo sale de los tokens `--ds-*` de `src/styles.css`. Si falta un
   token, se añade allí y se documenta antes de usarlo.
2. **Tipografía por nombre semántico.** `t-body`, `t-headline`, `t-footnote`…
   Nunca `text-sm`, `text-xs` ni un tamaño arbitrario. Los once estilos están en
   `src/styles.css` y son la escala de Dynamic Type.
3. **Cifras siempre con la clase `num`** y formateadas con `src/lib/format.ts`
   (es-CO, coma decimal). Nunca formatees un número a mano.
4. **Ningún control interactivo baja de 44×44.** Si el elemento visible es más
   pequeño, se amplía su zona de toque con relleno, no su tamaño aparente.
5. **Profundidad con capas y materiales, nunca con sombras duras.** `panel` no
   lleva borde: la tarjeta se lee por el salto de color. Las barras fijas van
   sobre `material` (translúcido + desenfoque).
6. **Nunca negro puro.** El fondo es `#1C1C1E`; el negro absoluto elimina la
   percepción de capas.
7. **Rellenos translúcidos en controles pequeños.** `bg-fill-3` / `bg-fill-4` en
   campos, insignias y pistas de barra, en lugar de una superficie opaca.
8. **El color nunca es el único indicador de estado.** Cumplido lleva check,
   fallado lleva cruz.
9. **Reutiliza antes de crear.** Resumen numérico → `StatCard`. Historial →
   `DataTable`. Lista con casillas → `ChecklistCard`. Sin datos → `EmptyState`.
   Una tabla nueva por módulo acaba en cinco paginaciones distintas.
10. **Menos de ~7 opciones → `Select`; más, o agrupadas → `Combobox`** (el que
    lleva buscador).
11. **Navegación:** los módulos se registran en `src/lib/navigation.ts` y se
    pintan solos en la barra de pestañas (móvil) y la lateral (escritorio).
    Nunca crees una navegación paralela ni un cajón con hamburguesa.
12. **Iconos:** `lucide-react`, `size-4`/`size-5`, `strokeWidth` 1.8. Nunca
    emojis.

Si añades un componente nuevo al sistema, añádelo también al catálogo de
`/design-system` y a `docs/design-system.md`. Lo que no aparece en el catálogo
tiende a divergir.

## Comandos

```bash
pnpm dev          # servidor de desarrollo (puerto 3000)
pnpm build        # build de producción
pnpm lint         # eslint
pnpm format       # prettier --write + eslint --fix
pnpm db:push      # sincroniza el esquema con Neon
pnpm db:studio    # Prisma Studio
```

Antes de dar por terminado un cambio de interfaz: `npx tsc --noEmit`,
`pnpm format` y `pnpm lint`.

## Convenciones de código

- Importaciones internas con el alias `#/*` (mapeado a `./src/*`).
- Componentes de datos en `src/components/data`: reciben por props lo que
  pintan, no hacen fetch ni tocan estado global.
- Primitivos de shadcn en `src/components/ui`: no se editan para cambiar la
  paleta —heredan los tokens por el mapeo de `:root`—, solo para corregir su
  comportamiento.
- Comentarios en español, explicando el porqué de una decisión, no el qué hace
  la línea.
