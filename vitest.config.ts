import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const root = fileURLToPath(new URL('.', import.meta.url))

// Vite names a file either in full or from the project root, as in /src/theme/styles.ts.
const full = (path: string) => (path.startsWith(root) ? path : join(root, path))

export default defineConfig({
  plugins: [
    {
      // esbuild loads .css as text in the real build, so tests do the same.
      name: 'css-as-text',
      enforce: 'pre',
      resolveId(id, importer) {
        if (!id.endsWith('.css') || !importer) return
        return `${resolve(dirname(full(importer)), id)}.text`
      },
      load(id) {
        if (id.endsWith('.css.text')) return `export default ${JSON.stringify(readFileSync(full(id.slice(0, -5)), 'utf8'))}`
      }
    }
  ],
  resolve: { alias: { '@hermes/plugin-sdk': fileURLToPath(new URL('./tests/sdk-stub.tsx', import.meta.url)) } },
  test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'] }
})
