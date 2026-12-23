// @vitest-environment node
// Layout that only a real browser can show: columns stacking by width, and a tab row that scrolls
// inside its block. The boards are drawn from the source with the plugin's real styles in headless
// Chrome (tests/browser/harness.tsx), each in a box as wide as a chat column.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('..', import.meta.url))
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const found = existsSync(chrome)
if (!found) console.warn(`Skipped the layout checks in a real browser: Chrome was not found at ${chrome}. Set CHROME to run them.`)

type Box = { text: string; left: number; top: number; width: number; right: number }
type Columns = { fits: boolean; columns: Box[] }
type TabState = { selected: boolean[]; shown: string[]; fits: boolean }
type Tabs = {
  before: TabState & { rowWidth: number; labelsWidth: number; lastInView: boolean }
  afterEnd: TabState & { scrolled: boolean; lastInView: boolean; focused: boolean }
  afterFirst: TabState
  afterClick: TabState
}

let work = ''
let result: Record<string, unknown> = {}
const columns = (name: string) => result[name] as Columns
const only = (index: number, count = 6) => Array.from({ length: count }, (_, i) => i === index)

describe.skipIf(!found)('in a real browser', () => {
  beforeAll(async () => {
    work = mkdtempSync(join(tmpdir(), 'inlay-layout-'))
    await build({
      entryPoints: [join(root, 'tests/browser/harness.tsx')],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      jsx: 'automatic',
      loader: { '.css': 'text' },
      alias: { '@hermes/plugin-sdk': join(root, 'tests/sdk-stub.tsx') },
      define: { 'process.env.NODE_ENV': '"production"' },
      outfile: join(work, 'harness.js'),
      logLevel: 'error'
    })
    // The variables Hermes supplies are left unset: the layout does not depend on a color.
    writeFileSync(
      join(work, 'page.html'),
      '<!doctype html><html><head><meta charset="utf-8"><style>html, body { margin: 0; font-size: 16px; }</style></head>' +
        '<body><div id="root"></div><script src="harness.js"></script></body></html>'
    )
    const args = ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${join(work, 'profile')}`, '--virtual-time-budget=8000', '--window-size=1200,900', '--dump-dom']
    const done = spawnSync(chrome, [...args, pathToFileURL(join(work, 'page.html')).href], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    const json = /<script type="application\/json" id="result">(.*?)<\/script>/s.exec(done.stdout)?.[1]
    if (!json) throw new Error(`Chrome gave no measurements: ${done.stderr.slice(-400)}`)
    result = JSON.parse(json)
  }, 60_000)

  afterAll(() => rmSync(work, { recursive: true, force: true }))

  it('drew every board', () => {
    expect(result.drawn).toBe(true)
  })

  it.each([2, 3, 4])('stacks %i columns in their given order in a 390px chat column', count => {
    const { columns: found, fits } = columns(`columns-${count}-at-390`)
    expect(found.map(column => column.text)).toEqual(Array.from({ length: count }, (_, i) => `Column ${i + 1}1`))
    // One under the other: the same left edge and width, each lower than the one before.
    expect(new Set(found.map(column => column.left)).size).toBe(1)
    expect(new Set(found.map(column => column.width)).size).toBe(1)
    expect(found.map(column => column.top)).toEqual([...found.map(column => column.top)].sort((a, b) => a - b))
    expect(new Set(found.map(column => column.top)).size).toBe(count)
    expect(found[0]!.width).toBeGreaterThan(300)
    expect(fits).toBe(true)
  })

  it.each([
    [2, 720],
    [3, 720],
    [4, 960]
  ])('sets %i columns side by side at equal width in a %ipx board', (count, width) => {
    const { columns: found, fits } = columns(`columns-${count}-at-${width}`)
    expect(found).toHaveLength(count)
    expect(new Set(found.map(column => column.top)).size).toBe(1)
    expect(found.map(column => column.left)).toEqual([...found.map(column => column.left)].sort((a, b) => a - b))
    expect(new Set(found.map(column => column.left)).size).toBe(count)
    const widths = found.map(column => column.width)
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1)
    // "About 200px": no column is shown narrower than 12rem.
    expect(Math.min(...widths)).toBeGreaterThanOrEqual(192)
    expect(fits).toBe(true)
  })

  it('stacks four columns at 720px, where each would be narrower than about 200px', () => {
    const { columns: found, fits } = columns('columns-4-at-720')
    expect(new Set(found.map(column => column.left)).size).toBe(1)
    expect(new Set(found.map(column => column.top)).size).toBe(4)
    expect(fits).toBe(true)
  })

  describe('six tabs in a 390px chat column', () => {
    const tabs = () => result['tabs-6-at-390'] as Tabs

    it('starts on the first tab, with a row of labels wider than the block', () => {
      const { before } = tabs()
      expect(before.selected).toEqual(only(0))
      expect(before.shown).toEqual(['In Overview1'])
      expect(before.labelsWidth).toBeGreaterThan(before.rowWidth)
      expect(before.rowWidth).toBeLessThanOrEqual(390)
      expect(before.lastInView).toBe(false)
    })

    it('scrolls the row inside the block and never the chat', () => {
      const { before, afterEnd, afterFirst, afterClick } = tabs()
      expect([before.fits, afterEnd.fits, afterFirst.fits, afterClick.fits]).toEqual([true, true, true, true])
      expect(afterEnd.scrolled).toBe(true)
    })

    it('reaches the last tab by keyboard, and brings it into view', () => {
      const { afterEnd } = tabs()
      expect(afterEnd.selected).toEqual(only(5))
      expect(afterEnd.shown).toEqual(['In Settings1'])
      expect(afterEnd.focused).toBe(true)
      expect(afterEnd.lastInView).toBe(true)
    })

    it('reaches the last tab by a click', () => {
      const { afterFirst, afterClick } = tabs()
      expect(afterFirst.selected).toEqual(only(0))
      expect(afterClick.selected).toEqual(only(5))
      expect(afterClick.shown).toEqual(['In Settings1'])
    })
  })
})
