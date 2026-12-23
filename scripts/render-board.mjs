// Development helper, not part of the plugin: draws one board with the built desktop/plugin.js and
// saves a PNG of it in light and in dark.
//
//   node scripts/render-board.mjs <board.json> <output-folder> <file-name-start> [width] [extra.css]
//                                 [--theme=<name>] [--look=<json>] [--settings]
//
// The optional extra.css is added to the page after the plugin's styles, to try out variable values.
// With --theme the board is drawn in that theme, as if the reader had picked it, and the page says
// which mode it is in the way Hermes does. The page around the board keeps the stand-in Hermes colors.
// --look gives every saved choice at once, such as --look='{"theme":"mono","spacing":"compact"}'.
// With --settings the plugin's settings page is drawn in place of the board, with those choices saved.
//
// The built file is registered against the test stand-in for Hermes (tests/sdk-stub.tsx) inside
// headless Chrome. The colors are stand-ins for a Hermes theme, set below, so the picture shows the
// layout and the plugin's own styles, not the exact colors of the running app.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const theme = process.argv.find(arg => arg.startsWith('--theme='))?.slice(8)
const lookText = process.argv.find(arg => arg.startsWith('--look='))?.slice(7)
const look = lookText ? JSON.parse(lookText) : theme ? { theme } : null
const settings = process.argv.includes('--settings')
const [boardFile, outDir, name, widthText, extraFile] = process.argv.slice(2).filter(arg => !arg.startsWith('--'))
if (!boardFile || !outDir || !name) {
  console.error('usage: node scripts/render-board.mjs <board.json> <output-folder> <file-name-start> [width]')
  process.exit(2)
}
const width = Number(widthText ?? 720)
const extra = extraFile ? readFileSync(extraFile, 'utf8') : ''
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
    '--ui-red': '#c0392b',
    '--ui-yellow': '#c08532'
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
    '--ui-red': '#f0736a',
    '--ui-yellow': '#e0b35a'
  }
}

const board = JSON.parse(readFileSync(boardFile, 'utf8'))
const work = mkdtempSync(join(tmpdir(), 'inlay-render-'))

const harness = `
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import plugin from './desktop/plugin.js'
const contributions = []
const pages = []
plugin.register({
  registerMany: list => (contributions.push(...list), () => {}),
  registerSettingsPage: page => (pages.push(page), () => {}),
  onDispose: () => {},
  storage: { get: (key, fallback) => (key === 'look' ? ${JSON.stringify(look)} ?? fallback : fallback), set() {}, remove() {} },
  rest: async () => (${JSON.stringify(board)})
})
const directive = contributions[0].data
const Page = () => pages[0].render()
createRoot(document.getElementById('root')).render(
  ${settings} ? createElement(Page) : directive.render({ attrs: { id: 'a'.repeat(24) }, sessionId: 'picture', source: '', streaming: false })
)
const started = Date.now()
const timer = setInterval(() => {
  const drawn = document.querySelector('#root .inlay')
  const busy = document.querySelector('#root [aria-busy="true"]')
  if ((drawn && !busy) || Date.now() - started > 4000) {
    clearInterval(timer)
    document.documentElement.dataset.height = String(Math.ceil(document.body.getBoundingClientRect().height))
    document.documentElement.dataset.tag = directive.name
    const root = document.getElementById('root')
    document.documentElement.dataset.overflow = String(root.scrollWidth - root.clientWidth)
  }
}, 20)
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
  writeFileSync(
    page,
    `<!doctype html><html class="${mode}" data-hermes-mode="${mode}"><head><meta charset="utf-8"><style>
      :root { ${vars} color-scheme: ${mode}; }
      html, body { margin: 0; background: ${theme.page}; }
      body { padding: ${theme ? '12px 24px' : '4px 16px'}; font-family: -apple-system, system-ui, sans-serif; font-size: 16px; }
    </style></head><body><div id="root"></div><script src="harness.js"></script><style>${extra}</style></body></html>`
  )
  const url = pathToFileURL(page).href
  const dom = run(['--virtual-time-budget=6000', `--window-size=${width},900`, '--dump-dom', url])
  const height = Number(/data-height="(\d+)"/.exec(dom)?.[1] ?? 0)
  const tag = /data-tag="([^"]+)"/.exec(dom)?.[1]
  const overflow = Number(/data-overflow="(-?\d+)"/.exec(dom)?.[1] ?? 0)
  if (!height || !/class="[^"]*\binlay\b/.test(dom)) throw new Error(`the board was not drawn in ${mode}`)
  // A block the plugin could not draw shows the problem block, so a picture with one is not a clean drawing.
  if (/class="inlay-problem"/.test(dom)) throw new Error(`the board drew an error block in ${mode}`)
  const out = resolve(outDir, `${name}-${mode}.png`)
  run(['--virtual-time-budget=6000', '--hide-scrollbars', '--force-device-scale-factor=2', `--window-size=${width},${height}`, `--screenshot=${out}`, url])
  console.log(`${out} (tag ${tag}, ${width}x${height}, sideways overflow ${overflow}px)`)
}
