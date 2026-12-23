// Development helper, not part of the plugin: draws one board with the built desktop/plugin.js, reads
// one point of one chart by keyboard, and saves a PNG of that in light and in dark. It also steps
// through every point of every chart and prints how far the readout came from the block's edges.
//
//   node scripts/render-chart.mjs <board.json> <output-folder> <file-name-start> [width] [chart] [point]
//
// `chart` is the chart's place among the charts on the board, from 1. `point` is the point to read,
// from 1, or "last", "none" for no readout, or "data" to open the chart's data table.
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
const [boardFile, outDir, name, widthText, chartText, pointText] = process.argv.slice(2)
if (!boardFile || !outDir || !name) {
  console.error('usage: node scripts/render-chart.mjs <board.json> <output-folder> <file-name-start> [width] [chart] [point]')
  process.exit(2)
}
const width = Number(widthText ?? 720)
const chart = Number(chartText ?? 1)
const point = pointText ?? 'none'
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
const work = mkdtempSync(join(tmpdir(), 'inlay-chart-'))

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
const press = (node, key) => node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
const settle = () => new Promise(done => setTimeout(done, 30))
const want = ${JSON.stringify({ chart, point })}
setTimeout(async () => {
  const frames = [...document.querySelectorAll('#root .inlay-chart-frame')]
  const out = { board: Math.round(document.querySelector('#root .inlay').getBoundingClientRect().width), charts: [] }
  for (const frame of frames) {
    const picture = frame.querySelector('svg').getBoundingClientRect()
    const points = Number(frame.getAttribute('aria-valuemax'))
    const seen = { points, chart: Math.round(picture.width), sides: {}, left: Infinity, right: Infinity, top: Infinity, bottom: Infinity, widest: 0, overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth }
    frame.focus()
    press(frame, 'Home')
    for (let i = 0; i < points; i++) {
      await settle()
      const readout = frame.querySelector('.inlay-chart-readout')
      // Read both together, because giving the chart focus can scroll the page.
      const block = frame.closest('.inlay-block').getBoundingClientRect()
      const box = readout.getBoundingClientRect()
      seen.sides[readout.dataset.side] = (seen.sides[readout.dataset.side] ?? 0) + 1
      seen.left = Math.min(seen.left, Math.round(box.left - block.left))
      seen.right = Math.min(seen.right, Math.round(block.right - box.right))
      seen.top = Math.min(seen.top, Math.round(box.top - block.top))
      seen.bottom = Math.min(seen.bottom, Math.round(block.bottom - box.bottom))
      seen.widest = Math.max(seen.widest, Math.round(box.width))
      press(frame, 'ArrowRight')
    }
    frame.blur()
    out.charts.push(seen)
  }
  const frame = frames[want.chart - 1]
  if (frame && want.point === 'data') {
    frame.closest('.inlay-chart').querySelector('.inlay-chart-toggle').click()
  } else if (frame && want.point !== 'none') {
    frame.focus()
    press(frame, want.point === 'last' ? 'End' : 'Home')
    for (let i = 1; i < Number(want.point); i++) press(frame, 'ArrowRight')
  }
  await settle()
  document.documentElement.dataset.out = JSON.stringify(out)
  document.documentElement.dataset.height = String(Math.ceil(document.body.getBoundingClientRect().height))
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
  const dom = run(['--virtual-time-budget=12000', `--window-size=${Math.max(width, 500)},900`, '--dump-dom', url])
  const found = /data-out="([^"]+)"/.exec(dom)?.[1]
  const height = Number(/data-height="(\d+)"/.exec(dom)?.[1] ?? 0)
  if (!found || !height) throw new Error(`no chart was drawn in ${mode}`)
  const out = resolve(outDir, `${name}-${mode}.png`)
  run(['--virtual-time-budget=12000', '--hide-scrollbars', '--force-device-scale-factor=2', `--window-size=${width},${height}`, `--screenshot=${out}`, url])
  console.log(`${out} (${width}x${height}) ${found.replaceAll('&quot;', '"')}`)
}
