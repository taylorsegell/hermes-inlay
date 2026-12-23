// Runs inside headless Chrome, for tests/layout-browser.test.ts. It draws boards at set widths with the
// plugin's real styles, measures where things landed, and leaves the numbers on the page for the test.
// jsdom has no layout, so stacking and scrolling can only be checked this way.
import type { PluginContext, PluginContribution, TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import plugin from '../../src/plugin.tsx'

const one = (label: string) => ({ type: 'metrics', metrics: [{ label, value: 1 }] })
const columns = (count: number) => ({
  blocks: [{ type: 'columns', columns: Array.from({ length: count }, (_, i) => ({ blocks: [one(`Column ${i + 1}`)] })) }]
})
const LABELS = ['Overview', 'Revenue', 'Customers', 'Support tickets', 'Forecast', 'Settings']
const tabs = { blocks: [{ type: 'tabs', tabs: LABELS.map(label => ({ label, blocks: [one(`In ${label}`)] })) }] }

/** Each case is one board in a box as wide as a chat column. */
const CASES: Record<string, { width: number; board: unknown }> = {
  'columns-2-at-390': { width: 390, board: columns(2) },
  'columns-3-at-390': { width: 390, board: columns(3) },
  'columns-4-at-390': { width: 390, board: columns(4) },
  'columns-2-at-720': { width: 720, board: columns(2) },
  'columns-3-at-720': { width: 720, board: columns(3) },
  'columns-4-at-720': { width: 720, board: columns(4) },
  'columns-4-at-960': { width: 960, board: columns(4) },
  'tabs-6-at-390': { width: 390, board: tabs }
}

const names = Object.keys(CASES)
const id = (name: string) => names.indexOf(name).toString(16).padStart(24, '0')
const contributions: PluginContribution[] = []
plugin.register({
  registerMany: (list: PluginContribution[]) => (contributions.push(...list), () => {}),
  onDispose: () => {},
  rest: async (path: string) => CASES[names[parseInt(path.split('/').pop()!, 16)]!]!.board
} as unknown as PluginContext)
const directive = contributions[0]!.data as { render: (props: TranscriptDirectiveProps) => ReactNode }

createRoot(document.getElementById('root')!).render(
  names.map(name => (
    <div data-case={name} key={name} style={{ width: CASES[name]!.width }}>
      {directive.render({ attrs: { id: id(name) }, sessionId: null, source: '', streaming: false })}
    </div>
  ))
)

const host = (name: string) => document.querySelector<HTMLElement>(`[data-case="${name}"]`)!
const box = (node: Element) => {
  const { left, top, width, right } = node.getBoundingClientRect()
  return { left: Math.round(left), top: Math.round(top), width: Math.round(width), right: Math.round(right) }
}
/** True when nothing in the case is wider than its box, which is what would make the chat scroll sideways. */
const fits = (name: string) => host(name).scrollWidth <= host(name).clientWidth
// A timer and not an animation frame: headless Chrome draws no frames while it only reads the page.
const settle = () => new Promise(resolve => setTimeout(resolve, 50))

function measureColumns(name: string) {
  const found = [...host(name).querySelectorAll('.inlay-column')]
  return { fits: fits(name), columns: found.map(node => ({ text: node.textContent, ...box(node) })) }
}

async function measureTabs(name: string) {
  const row = host(name).querySelector<HTMLElement>('[role="tablist"]')!
  const all = () => [...host(name).querySelectorAll<HTMLElement>('[role="tab"]')]
  const state = () => ({
    selected: all().map(tab => tab.getAttribute('aria-selected') === 'true'),
    // A panel that is shown takes up room; a hidden one has no box at all.
    shown: [...host(name).querySelectorAll<HTMLElement>('[role="tabpanel"]')].flatMap(panel => (panel.getClientRects().length ? [panel.textContent] : [])),
    fits: fits(name)
  })
  const before = { ...state(), rowWidth: row.clientWidth, labelsWidth: row.scrollWidth, lastInView: box(all().at(-1)!).right <= box(row).right }
  // By keyboard: End from the first tab chooses the last, and the row scrolls to show it.
  all()[0]!.focus()
  all()[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }))
  await settle()
  const last = all().at(-1)!
  const afterEnd = { ...state(), scrolled: row.scrollLeft > 0, lastInView: box(last).left >= box(row).left && box(last).right <= box(row).right, focused: document.activeElement === last }
  // By pointer: back to the first, then the last again by a click.
  all()[0]!.click()
  await settle()
  const afterFirst = state()
  last.click()
  await settle()
  return { before, afterEnd, afterFirst, afterClick: state() }
}

const started = Date.now()
const timer = setInterval(async () => {
  const drawn = names.every(name => host(name)?.querySelector('.inlay-block') && !host(name).querySelector('[aria-busy="true"]'))
  if (!drawn && Date.now() - started < 4000) return
  clearInterval(timer)
  const result: Record<string, unknown> = { drawn }
  if (drawn) {
    for (const name of names) result[name] = name.startsWith('tabs') ? await measureTabs(name) : measureColumns(name)
  }
  const out = document.createElement('script')
  out.type = 'application/json'
  out.id = 'result'
  out.textContent = JSON.stringify(result)
  document.body.append(out)
}, 20)
