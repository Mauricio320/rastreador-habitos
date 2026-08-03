import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import neon from './neon-vite-plugin.ts'
import { nitro } from 'nitro/vite'

// El adaptador de Nitro solo se aplica al construir.
//
// En desarrollo, su worker (nitro 3 beta) se queda colgado en Windows con
// "transport invoke timed out ... getBuiltins" y toda petición devuelve 500.
// TanStack Start trae su propio servidor de desarrollo, así que Nitro solo
// hace falta para generar el artefacto de despliegue.
const config = defineConfig(({ command }) => ({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    neon,
    ...(command === 'build'
      ? [nitro({ rollupConfig: { external: [/^@sentry\//] } })]
      : []),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
}))

export default config
