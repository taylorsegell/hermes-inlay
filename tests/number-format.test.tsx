import type { PluginContribution, TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatTick } from '../src/blocks/chart/scale.ts'
import { formatNumber, type NumberStyle } from '../src/core/format.ts'
import plugin from '../src/plugin.tsx'
import { NUMBER_STYLES } from '../src/theme/choices.ts'
import { stubContext } from './sdk-stub.tsx'

const page = document.documentElement
const stops: (() => void)[] = []
// The space in "1 234,5" does not break, so a number is never split over two lines.
const SPACE = '\u00a0'

afterEach(() => {
  cleanup()
  stops.splice(0).forEach(stop => stop())
  document.head.replaceChildren()
  page.removeAttribute('lang')
})

/** What each choice makes of the same four values, in an English app. */
const EXPECTED: Record<NumberStyle, { number: string; money: string; wholeMoney: string; percent: string; small: string }> = {
  auto: { number: '1,234.5', money: '$48,250.75', wholeMoney: '$48,250', percent: '-1,203.25%', small: '0.0043' },
  'comma-dot': { number: '1,234.5', money: '$48,250.75', wholeMoney: '$48,250', percent: '-1,203.25%', small: '0.0043' },
  'dot-comma': { number: '1.234,5', money: '$48.250,75', wholeMoney: '$48.250', percent: '-1.203,25%', small: '0,0043' },
  'space-comma': { number: `1${SPACE}234,5`, money: `$48${SPACE}250,75`, wholeMoney: `$48${SPACE}250`, percent: `-1${SPACE}203,25%`, small: '0,0043' }
}

describe('the shared number formatter', () => {
  it('offers automatic and the three fixed formats', () => {
    expect([...NUMBER_STYLES]).toEqual(['auto', 'comma-dot', 'dot-comma', 'space-comma'])
  })

  it.each(NUMBER_STYLES)('writes numbers, money and percentages as %s', style => {
    page.lang = 'en'
    const want = EXPECTED[style]
    expect(formatNumber(1234.5, 'number', undefined, style)).toBe(want.number)
    expect(formatNumber(48250.75, 'currency', 'USD', style)).toBe(want.money)
    expect(formatNumber(48250, 'currency', 'USD', style)).toBe(want.wholeMoney)
    expect(formatNumber(-1203.25, 'percent', undefined, style)).toBe(want.percent)
    expect(formatNumber(0.00432, 'number', undefined, style)).toBe(want.small)
  })

  it('keeps to automatic when no format is given', () => {
    page.lang = 'en'
    expect(formatNumber(1234.5)).toBe('1,234.5')
    expect(formatNumber(48250, 'currency', 'USD')).toBe('$48,250')
  })

  it("follows the app's language when the choice is automatic", () => {
    page.lang = 'de'
    expect(formatNumber(1234.5)).toBe('1.234,5')
    page.lang = 'en'
    expect(formatNumber(1234.5)).toBe('1,234.5')
  })

  it("changes only the two marks, so money keeps the place the app's language gives its symbol", () => {
    page.lang = 'de'
    const german = formatNumber(48250.75, 'currency', 'EUR')
    expect(german).toMatch(/^48\.250,75\s€$/)
    expect(formatNumber(48250.75, 'currency', 'EUR', 'comma-dot')).toBe(german.replace('.', '#').replace(',', '.').replace('#', ','))
  })

  it('groups a four-digit number in a language that would leave it ungrouped', () => {
    page.lang = 'es'
    expect(formatNumber(1234.5, 'number', undefined, 'dot-comma')).toBe('1.234,5')
  })

  it("falls back to the system's language when the page names one that does not exist", () => {
    page.lang = 'not a language'
    expect(() => formatNumber(1234.5)).not.toThrow()
    expect(formatNumber(1234.5, 'number', undefined, 'dot-comma')).toMatch(/^1\.234,5$/)
  })
})

/** The real plugin with its settings page open and one board in a chat that holds `blocks`. */
async function open(blocks: unknown[], saved?: unknown) {
  page.lang = 'en'
  const contributions: PluginContribution[] = []
  const rest = vi.fn(async () => ({ blocks }))
  const stub = stubContext({ registerMany: list => (contributions.push(...list), () => {}), rest: rest as never })
  stops.push(stub.stop)
  if (saved !== undefined) stub.ctx.storage.set('look', saved)
  plugin.register(stub.ctx)
  const directive = contributions[0]!.data as { render: (props: TranscriptDirectiveProps) => ReactNode }
  const Page = () => stub.pages[0]!.render()
  render(
    <>
      <div data-testid="chat">{directive.render({ attrs: { id: 'a'.repeat(24) }, sessionId: null, source: '', streaming: false })}</div>
      <Page />
    </>
  )
  const chat = screen.getByTestId('chat')
  await vi.waitFor(() => expect(chat.querySelector('[aria-busy="true"]')).toBeNull())
  const choose = (name: string | RegExp) => userEvent.click(within(screen.getByRole('group', { name: 'Number format' })).getByRole('radio', { name }))
  return { chat, choose, rest, ...stub }
}

const METRICS = {
  type: 'metrics',
  metrics: [
    { label: 'Orders', value: 1234.5 },
    { label: 'Revenue', value: 48250.75, format: 'currency', currency: 'USD' },
    { label: 'Change', value: -1203.25, format: 'percent' },
    { label: 'Status', value: '1,000 open' }
  ]
}

describe('the number format choice', () => {
  it.each(NUMBER_STYLES)('reaches the numbers in metrics as %s', async style => {
    const { chat } = await open([METRICS], { numbers: style })
    const shown = [...chat.querySelectorAll('.inlay-metric-value')].map(node => node.textContent)
    // Text the agent wrote is not a number, so it is left as written.
    expect(shown).toEqual([EXPECTED[style].number, EXPECTED[style].money, EXPECTED[style].percent, '1,000 open'])
  })

  it('changes a board in a chat and the sample board at once', async () => {
    const { chat, choose, ctx } = await open([METRICS])
    const preview = within(screen.getByRole('region', { name: 'Preview' }))
    expect(within(chat).getByText('1,234.5')).toBeTruthy()
    expect(preview.getByText('1,234.5')).toBeTruthy()
    await choose('1.234,5')
    expect(within(chat).getByText('1.234,5')).toBeTruthy()
    expect(within(chat).getByText('$48.250,75')).toBeTruthy()
    expect(preview.getByText('1.234,5')).toBeTruthy()
    expect(ctx.storage.get('look', null)).toMatchObject({ numbers: 'dot-comma' })
    await choose('1 234,5')
    // Testing Library would turn the unbroken space into a plain one, so the text is compared as it is.
    expect(within(chat).getByText(`1${SPACE}234,5`, { normalizer: text => text })).toBeTruthy()
    await choose('1,234.5')
    expect(within(chat).getByText('1,234.5')).toBeTruthy()
    await choose(/Automatic/)
    expect(within(chat).getByText('1,234.5')).toBeTruthy()
  })

  it('reaches a board when the choice is made in another window', async () => {
    const { chat, ctx } = await open([METRICS])
    act(() => {
      ctx.storage.set('look', { numbers: 'dot-comma' })
      window.dispatchEvent(new StorageEvent('storage'))
    })
    expect(within(chat).getByText('1.234,5')).toBeTruthy()
  })

  it.each(NUMBER_STYLES)('reaches the cells of a table as %s', async style => {
    const block = {
      type: 'table',
      columns: [
        { key: 'name', label: 'Account', type: 'text' },
        { key: 'units', label: 'Units', type: 'number' },
        { key: 'revenue', label: 'Revenue', type: 'currency', currency: 'USD' },
        { key: 'growth', label: 'Growth', type: 'percent' }
      ],
      rows: [{ name: '1,000 Northwind', units: 1234.5, revenue: 48250.75, growth: -1203.25 }]
    }
    const { chat } = await open([block], { numbers: style })
    const shown = [...chat.querySelectorAll('.inlay-table-value')].map(node => node.textContent)
    // A text cell is not a number, so it is left as written.
    expect(shown).toEqual(['1,000 Northwind', EXPECTED[style].number, EXPECTED[style].money, EXPECTED[style].percent])
  })

  it.each(NUMBER_STYLES)('reaches the values of a chart as %s: the readout, the spoken value, the axis and the data table', async style => {
    const block = { type: 'chart', kind: 'bar', labels: ['Jan', 'Feb'], format: 'currency', currency: 'USD', series: [{ name: 'Orders', values: [48250.75, 1250] }] }
    const { chat } = await open([block], { numbers: style })
    const plot = within(chat).getByRole('slider')
    expect(plot.getAttribute('aria-valuetext')).toContain(`Orders ${EXPECTED[style].money}`)
    act(() => plot.focus())
    expect(chat.querySelector('.inlay-chart-readout-value')?.textContent).toBe(EXPECTED[style].money)
    // The axis is written short, and its decimal mark follows the choice too.
    expect(formatTick(1500, 'number', undefined, style)).toBe(style === 'dot-comma' || style === 'space-comma' ? '1,5K' : '1.5K')
    expect(formatTick(48000, 'currency', 'USD', style)).toBe('$48K')
    await userEvent.click(within(chat).getByRole('button', { name: /data/i }))
    expect([...chat.querySelectorAll('.inlay-table-value')].map(node => node.textContent)).toContain(EXPECTED[style].money)
  })

  it('changes an open table and chart at once', async () => {
    const { chat, choose } = await open([
      { type: 'table', columns: [{ key: 'units', label: 'Units', type: 'number' }], rows: [{ units: 1234.5 }] },
      { type: 'chart', kind: 'line', labels: ['Jan', 'Feb'], series: [{ name: 'Orders', values: [9876.5, 2] }] }
    ])
    expect(within(chat).getByText('1,234.5')).toBeTruthy()
    await choose('1.234,5')
    expect(within(chat).getByText('1.234,5')).toBeTruthy()
    expect(within(chat).getByRole('slider').getAttribute('aria-valuetext')).toContain('9.876,5')
  })
})

describe('the text version', () => {
  it('cannot be reached by a choice: no choice is ever sent to the backend, which writes it', async () => {
    const { choose, rest } = await open([METRICS])
    const before = rest.mock.calls.length
    expect(rest.mock.calls.map(call => (call as unknown[])[0])).toEqual([`/boards/${'a'.repeat(24)}`])
    await choose('1.234,5')
    await userEvent.click(within(screen.getByRole('group', { name: 'Theme' })).getByRole('radio', { name: 'Mono Bold' }))
    await userEvent.click(within(screen.getByRole('group', { name: 'Spacing' })).getByRole('radio', { name: 'Compact' }))
    expect(rest.mock.calls.length).toBe(before)
  })
})
