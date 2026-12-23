// Development helper, not part of the plugin: draws one board with the built desktop/plugin.js,
// scrolls its first table sideways to the end, and saves a PNG of that in light and in dark. It also
// prints where the first and last columns sit before and after, to show the first column stays put.
//
//   node scripts/render-scrolled.mjs <board.json> <output-folder> <file-name-start> [width]
//
// Like scripts/render-board.mjs, it registers the built file against the test stand-in for Hermes
// (tests/sdk-stub.tsx) inside headless Chrome, with stand-in colors. It is not the running app.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const [boardFile, outDir, name, widthText] = process.argv.slice(2)
if (!boardFile || !outDir || !name) {
  console.error('usage: node scripts/render-scrolled.mjs <board.json> <output-folder> <file-name-start> [width]')
  process.exit(2)
}
const width = Number(widthText ?? 390)
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
if (!existsSync(chrome)) {
  console.error(`Chrome was not found at ${chrome}. Set CHROME to a Chrome or Chromium binary.`)
  process.exit(2)
}

const THEMES = {
  light: {
    page: '#ffffff',
    '--ui-text-primary': '#1c1c1e',
    '--ui-text-secondary': '#6b6b70',
    '--ui-stroke-tertiary': '#ececee',
    '--ui-stroke-secondary': '#dcdce0',
    '--ui-widget-surface-background': '#fafafa',
    '--ui-control-hover-background': '#f0f0f2',
    '--ui-accent': '#3b6fd4',
    '--ui-green': '#1f8a4c',
    '--ui-red': '#c0392b'
  },
  dark: {
    page: '#161618',
    '--ui-text-primary': '#f2f2f4',
    '--ui-text-secondary': '#a0a0a8',
    '--ui-stroke-tertiary': '#2a2a2e',
    '--ui-stroke-secondary': '#3a3a40',
    '--ui-widget-surface-background': '#1e1e21',
    '--ui-control-hover-background': '#2a2a2e',
    '--ui-accent': '#7aa2f7',
    '--ui-green': '#4cc38a',
    '--ui-red': '#f0736a'
  }
}

const board = JSON.parse(readFileSync(boardFile, 'utf8'))
const work = mkdtempSync(join(tmpdir(), 'inlay-scrolled-'))

const harness = `
import { createRoot } from 'react-dom/client'
import plugin from './desktop/plugin.js'
const contributions = []
plugin.register({
  registerMany: list => (contributions.push(...list), () => {}),
  registerSettingsPage: () => () => {},
  storage: { get: (key, fallback) => fallback, set() {}, remove() {} },
  onDispose: () => {},
  rest: async () => (${JSON.stringify(board)})
})
const directive = contributions[0].data
createRoot(document.getElementById('root')).render(
  directive.render({ attrs: { id: 'a'.repeat(24) }, sessionId: null, source: '', streaming: false })
)
const edges = node => {
  const box = node.getBoundingClientRect()
  return [Math.round(box.left), Math.round(box.right)]
}
setTimeout(() => {
  const area = document.querySelector('#root .inlay-table-scroll')
  if (!area) return
  const places = () => ({
    first: edges(area.querySelector('tbody tr > :first-child')),
    last: edges(area.querySelector('tbody tr > :last-child'))
  })
  const out = { board: edges(document.querySelector('#root .inlay')), visible: area.clientWidth, whole: area.scrollWidth, tabIndex: area.tabIndex, before: places() }
  area.scrollLeft = area.scrollWidth
  // Headless Chrome does not always send the scroll event before the picture is taken.
  area.dispatchEvent(new Event('scroll'))
  setTimeout(() => {
    out.after = { scrolledBy: area.scrollLeft, ...places() }
    document.documentElement.dataset.out = JSON.stringify(out)
    document.documentElement.dataset.height = String(Math.ceil(document.body.getBoundingClientRect().height))
  }, 400)
}, 300)
`
await build({
  stdin: { contents: harness, resolveDir: root, loader: 'js' },
  bundle: true,
  format: 'iife',
  platform: 'browser',
  jsx: 'automatic',
  alias: { '@hermes/plugin-sdk': join(root, 'tests/sdk-stub.tsx') },
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: join(work, 'harness.js'),
  logLevel: 'error'
})

function run(args) {
  const done = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${join(work, 'profile')}`, ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024
  })
  if (done.status !== 0) throw new Error(`Chrome failed: ${done.stderr.slice(-400)}`)
  return done.stdout
}

mkdirSync(outDir, { recursive: true })
for (const [mode, theme] of Object.entries(THEMES)) {
  const vars = Object.entries(theme).filter(([key]) => key.startsWith('--')).map(([key, value]) => `${key}: ${value};`).join(' ')
  const page = join(work, `${mode}.html`)
  // Headless Chrome lays a page out at 500px or wider, so the body is held to the width asked for.
  writeFileSync(
    page,
    `<!doctype html><html class="${mode}"><head><meta charset="utf-8"><style>
      :root { ${vars} color-scheme: ${mode}; }
      html, body { margin: 0; background: ${theme.page}; }
      body { box-sizing: border-box; width: ${width}px; padding: 4px 16px; font-family: -apple-system, system-ui, sans-serif; font-size: 16px; }
    </style></head><body><div id="root"></div><script src="harness.js"></script></body></html>`
  )
  const url = pathToFileURL(page).href
  const dom = run(['--virtual-time-budget=6000', `--window-size=${width},900`, '--dump-dom', url])
  const found = /data-out="([^"]+)"/.exec(dom)?.[1]
  const height = Number(/data-height="(\d+)"/.exec(dom)?.[1] ?? 0)
  if (!found || !height) throw new Error(`no table was drawn in ${mode}`)
  const out = resolve(outDir, `${name}-${mode}.png`)
  run(['--virtual-time-budget=6000', '--hide-scrollbars', '--force-device-scale-factor=2', `--window-size=${width},${height}`, `--screenshot=${out}`, url])
  console.log(`${out} (${width}x${height}) ${found.replaceAll('&quot;', '"')}`)
}
