import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { BlockFrame } from '../../core/BlockFrame.tsx'
import { checkBoard } from '../../core/board.ts'
import { Chart, DEFAULT_WIDTH, describePoint, readoutPlace } from './Chart.tsx'
import { formatTick, layout, linePath, shortLabel, standsAlone, textWidth, valueAxis } from './scale.ts'
import type { ChartData } from './schema.ts'

afterEach(cleanup)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

type Series = ChartData['series']
const chart = (kind: ChartData['kind'], series: Series, more: Partial<ChartData> = {}): ChartData => ({
  type: 'chart',
  kind,
  labels: MONTHS.slice(0, series[0]!.values.length),
  series,
  ...more
})
const one = (...values: (number | null)[]): Series => [{ name: 'Sales', values }]

const draw = (data: ChartData) => render(<Chart data={data} />)
const frame = () => screen.getByRole('slider')
const focus = () => act(() => frame().focus())
const picture = () => frame().querySelector('svg')!
const all = (selector: string) => [...picture().querySelectorAll(selector)]
const number = (node: Element, name: string) => Number(node.getAttribute(name))
const lines = () => all('.inlay-chart-line').map(path => path.getAttribute('d')!)
const bars = (series = 1) => all(`[data-series="${series}"] > .inlay-chart-bar`)
const legend = () => within(screen.getByRole('list')).getAllByRole('listitem').map(item => item.textContent)
const readout = () => frame().querySelector('.inlay-chart-readout')
/** The readout as rows of text: the label, then a name and a value for each series. */
const readoutRows = () => [...readout()!.children].map(row => (row.children.length ? [...row.children].slice(1).map(part => part.textContent) : row.textContent))
/** No sum went wrong anywhere in what was drawn. */
const expectSound = (container: HTMLElement) => expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/)

describe('value axis', () => {
  it('starts a bar chart at zero and ends on a round number', () => {
    expect(valueAxis([[12, 48, 31]], 'bar')).toEqual({ min: 0, max: 60, ticks: [0, 20, 40, 60] })
  })

  it('keeps zero in view when a bar chart has negative values', () => {
    const axis = valueAxis([[5, -3, 2]], 'bar')
    expect(axis.ticks).toContain(0)
    expect(axis.min).toBeLessThanOrEqual(-3)
    expect(axis.max).toBeGreaterThanOrEqual(5)
  })

  it('keeps zero in view when every bar is negative', () => {
    expect(valueAxis([[-40, -10]], 'bar')).toEqual({ min: -40, max: 0, ticks: [-40, -30, -20, -10, 0] })
  })

  it('lets a line chart follow its data, and crosses zero only when the data does', () => {
    expect(valueAxis([[31000, 48250]], 'line').min).toBe(30000)
    expect(valueAxis([[-2, 6]], 'line').ticks).toContain(0)
  })

  it('gives flat data a span around its value', () => {
    expect(valueAxis([[5, 5, 5]], 'line')).toEqual({ min: 2, max: 8, ticks: [2, 4, 6, 8] })
    expect(valueAxis([[-4, -4]], 'line')).toEqual({ min: -6, max: -2, ticks: [-6, -5, -4, -3, -2] })
    expect(valueAxis([[0, 0]], 'line')).toEqual({ min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1] })
    expect(valueAxis([[0, 0]], 'bar')).toEqual({ min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1] })
    expect(valueAxis([[7, 7]], 'bar')).toEqual({ min: 0, max: 8, ticks: [0, 2, 4, 6, 8] })
  })

  it('leaves missing values out of the range', () => {
    expect(valueAxis([[null, 10, null], [20, null, null]], 'line')).toEqual({ min: 10, max: 20, ticks: [10, 12.5, 15, 17.5, 20] })
  })

  it('keeps small steps free of stray digits', () => {
    expect(valueAxis([[0.1, 0.3]], 'line').ticks).toEqual([0.1, 0.15, 0.2, 0.25, 0.3])
  })

  it('writes short tick labels', () => {
    expect(formatTick(48000, 'currency', 'USD')).toBe('$48K')
    expect(formatTick(2500000)).toBe('2.5M')
    expect(formatTick(12.5, 'percent')).toBe('12.5%')
    expect(formatTick(-20)).toBe('-20')
    expect(formatTick(0.25)).toBe('0.25')
  })
})

describe('line paths', () => {
  const at = (x: number, y: number) => ({ x, y })

  it('breaks the stroke at a missing value', () => {
    expect(linePath([at(0, 1), at(10, 2), null, at(30, 4), at(40, 5)])).toBe('M0 1L10 2M30 4L40 5')
  })

  it('draws nothing for a line with no values', () => {
    expect(linePath([null, null])).toBe('')
  })

  it('knows a value with nothing on either side', () => {
    expect([0, 1, 2, 3, 4].map(i => standsAlone([1, null, 3, 4, null], i))).toEqual([true, false, false, false, false])
    expect(standsAlone([null, 2, null], 1)).toBe(true)
  })
})

describe('lines', () => {
  it('draws two series over twelve months with labelled axes and a legend naming both', () => {
    const data = chart('line', [
      { name: 'Revenue', values: [31, 34, 33, 36, 41, 48, 47, 52, 55, 51, 58, 63] },
      { name: 'Cost', values: [22, 22, 24, 23, 25, 26, 27, 27, 29, 30, 30, 31] }
    ])
    const { container } = draw(data)
    expect(lines()).toHaveLength(2)
    expect(legend()).toEqual(['Revenue', 'Cost'])
    expect(all('.inlay-chart-label').map(label => label.textContent)).toEqual(MONTHS)
    expect(all('.inlay-chart-tick').map(tick => tick.textContent)).toEqual(['20', '40', '60', '80'])
    expect(all('.inlay-chart-grid')).toHaveLength(4)
    expectSound(container)
  })

  it('tells series apart by stroke and mark as well as color', () => {
    draw(chart('line', [1, 2, 3, 4].map(n => ({ name: `S${n}`, values: [n, n + 1, n + 2] }))))
    const strokes = all('.inlay-chart-line').map(path => path.getAttribute('stroke-dasharray'))
    expect(new Set(strokes).size).toBe(4)
    const marks = [1, 2, 3, 4].map(n => {
      const mark = picture().querySelector(`[data-series="${n}"] > .inlay-chart-mark`)!
      return `${mark.tagName} ${(mark.getAttribute('d') ?? '').split('L').length}`
    })
    expect(new Set(marks).size).toBe(4)
    // The legend shows the same stroke and mark beside each name.
    const swatches = [...screen.getByRole('list').querySelectorAll('svg')]
    expect(swatches.map(swatch => swatch.querySelector('.inlay-chart-line')!.getAttribute('stroke-dasharray'))).toEqual(strokes)
    expect(swatches.every(swatch => swatch.querySelector('.inlay-chart-mark'))).toBe(true)
  })

  it('shows a gap for a missing value and never draws it as zero', () => {
    const data = chart('line', one(10, 20, null, 40, 50))
    const { container } = draw(data)
    const shape = layout(data, DEFAULT_WIDTH)
    expect(lines()[0]).toBe(`M${shape.xs[0]} ${shape.y(10)}L${shape.xs[1]} ${shape.y(20)}M${shape.xs[3]} ${shape.y(40)}L${shape.xs[4]} ${shape.y(50)}`)
    expect(all('.inlay-chart-mark')).toHaveLength(4)
    expect(shape.axis.ticks).not.toContain(0)
    expectSound(container)
  })

  it('marks a value that has a gap on both sides, which no stroke reaches', () => {
    const values = Array.from({ length: 20 }, (_, i) => (i === 4 || i === 6 ? null : i))
    draw(chart('line', [{ name: 'Sales', values }], { labels: values.map((_, i) => `Day ${i + 1}`) }))
    // Twenty points are too many to mark each one, so the only mark is the one standing alone.
    expect(all('.inlay-chart-mark')).toHaveLength(1)
    expect(lines()[0]!.match(/M/g)).toHaveLength(3)
  })

  it('draws flat data as a level line inside the chart', () => {
    const data = chart('line', one(5, 5, 5))
    const { container } = draw(data)
    const shape = layout(data, DEFAULT_WIDTH)
    const y = shape.y(5)
    expect(y).toBeGreaterThan(shape.top)
    expect(y).toBeLessThan(shape.bottom)
    expect(lines()[0]).toBe(`M${shape.xs[0]} ${y}L${shape.xs[1]} ${y}L${shape.xs[2]} ${y}`)
    expectSound(container)
  })

  it('draws a single series with a legend that names it', () => {
    const { container } = draw(chart('line', one(3, 9)))
    expect(lines()).toHaveLength(1)
    expect(legend()).toEqual(['Sales'])
    expectSound(container)
  })

  it('draws a series with one value left among missing ones', () => {
    const { container } = draw(chart('line', [{ name: 'A', values: [null, 7, null] }, { name: 'B', values: [null, null, null] }]))
    expect(lines()).toEqual([expect.stringMatching(/^M[\d.]+ [\d.]+$/), ''])
    expect(all('.inlay-chart-mark')).toHaveLength(1)
    expectSound(container)
  })

  it('draws negative values below a zero line that stands out', () => {
    const data = chart('line', one(-2, 6, -4))
    draw(data)
    const shape = layout(data, DEFAULT_WIDTH)
    const zero = picture().querySelector('.inlay-chart-grid[data-zero]')!
    expect(number(zero, 'y1')).toBe(shape.y(0))
    expect(shape.y(-4)).toBeGreaterThan(shape.y(0))
    expect(shape.y(-4)).toBeLessThanOrEqual(shape.bottom)
  })
})

describe('bars', () => {
  it('grows each bar from zero', () => {
    const data = chart('bar', one(12, 48, 31))
    const { container } = draw(data)
    const shape = layout(data, DEFAULT_WIDTH)
    expect(shape.axis.min).toBe(0)
    expect(bars().map(bar => number(bar, 'y') + number(bar, 'height'))).toEqual([shape.bottom, shape.bottom, shape.bottom])
    expect(bars().map(bar => number(bar, 'y'))).toEqual([12, 48, 31].map(shape.y))
    expect(picture().querySelector('[data-zero]')).toBeNull()
    expectSound(container)
  })

  it('draws a negative bar down from a zero line that stays in view', () => {
    const data = chart('bar', one(5, -3, 2))
    const { container } = draw(data)
    const shape = layout(data, DEFAULT_WIDTH)
    const zero = shape.y(0)
    expect(number(picture().querySelector('.inlay-chart-grid[data-zero]')!, 'y1')).toBe(zero)
    expect(zero).toBeGreaterThan(shape.top)
    expect(zero).toBeLessThan(shape.bottom)
    const [up, down] = bars()
    expect(number(up!, 'y') + number(up!, 'height')).toBeCloseTo(zero, 1)
    expect(number(down!, 'y')).toBe(zero)
    expect(number(down!, 'y') + number(down!, 'height')).toBeCloseTo(shape.y(-3), 1)
    expectSound(container)
  })

  it('draws no bar for a missing value, and a sliver for a real zero', () => {
    draw(chart('bar', one(4, null, 0)))
    expect(bars()).toHaveLength(2)
    expect(number(bars()[1]!, 'height')).toBe(1)
  })

  it('draws flat and all-zero data without a sum going wrong', () => {
    expectSound(draw(chart('bar', one(7, 7, 7))).container)
    expect(new Set(bars().map(bar => bar.getAttribute('height'))).size).toBe(1)
    cleanup()
    expectSound(draw(chart('bar', one(0, 0))).container)
  })

  it('sets four series side by side inside each point and tells them apart by fill', () => {
    const data = chart('bar', [1, 2, 3, 4].map(n => ({ name: `S${n}`, values: [n, n * 2] })))
    draw(data)
    const shape = layout(data, DEFAULT_WIDTH)
    const first = [1, 2, 3, 4].map(n => bars(n)[0]!)
    const lefts = first.map(bar => number(bar, 'x'))
    expect(lefts).toEqual([...lefts].sort((a, b) => a - b))
    expect(lefts[0]).toBeGreaterThanOrEqual(shape.xs[0]! - shape.band / 2)
    expect(lefts[3]! + number(first[3]!, 'width')).toBeLessThanOrEqual(shape.xs[0]! + shape.band / 2)
    const fills = first.map(bar => (bar as SVGElement).style.fill)
    expect(fills[0]).toBe('')
    expect(new Set(fills).size).toBe(4)
    // Every fill that is named exists, and the legend uses the same ones.
    for (const fill of fills.slice(1)) expect(picture().querySelector(`pattern#${/#([\w-]+)/.exec(fill)![1]}`)).toBeTruthy()
    const swatches = [...screen.getByRole('list').querySelectorAll('.inlay-chart-bar')]
    expect(swatches.map(swatch => (swatch as SVGElement).style.fill)).toEqual(fills)
  })

  it('draws very thin bars plain, in the chart and in the legend alike', () => {
    const labels = Array.from({ length: 60 }, (_, i) => `Day ${i + 1}`)
    const { container } = draw(chart('bar', [1, 2].map(n => ({ name: `S${n}`, values: labels.map((_, i) => i * n) })), { labels }))
    expect(bars(2)).toHaveLength(60)
    expect(number(bars(2)[0]!, 'width')).toBeLessThan(4)
    expect(container.querySelector('.inlay-chart-bar[data-filled]')).toBeNull()
    expect([...container.querySelectorAll<SVGElement>('.inlay-chart-bar')].every(bar => bar.style.fill === '')).toBe(true)
    expectSound(container)
  })
})

describe('labels under the axis', () => {
  it('shows only the labels that fit when there are 60 points', () => {
    const labels = Array.from({ length: 60 }, (_, i) => `Day ${i + 1}`)
    const data = chart('line', [{ name: 'Sales', values: labels.map((_, i) => i % 7) }], { labels })
    const { container } = draw(data)
    const shown = all('.inlay-chart-label')
    expect(shown.length).toBeGreaterThan(2)
    expect(shown.length).toBeLessThan(20)
    expect(shown[0]!.textContent).toBe('Day 1')
    const places = shown.map(label => number(label, 'x'))
    places.slice(1).forEach((x, i) => expect(x - places[i]!).toBeGreaterThan(textWidth('Day 60')))
    expectSound(container)
  })

  it('shortens a long label and keeps every label inside the chart', () => {
    expect(shortLabel('Professional services')).toBe('Professional…')
    expect(shortLabel('Hardware')).toBe('Hardware')
    const labels = ['Professional services and support', 'Hardware']
    for (const width of [200, 320, DEFAULT_WIDTH]) {
      for (const kind of ['line', 'bar'] as const) {
        const shape = layout(chart(kind, one(1, 2), { labels }), width)
        for (const { x, text } of shape.labels) {
          expect(x - textWidth(text) / 2).toBeGreaterThanOrEqual(0)
          expect(x + textWidth(text) / 2).toBeLessThanOrEqual(width)
        }
      }
    }
  })
})

describe('a chart that cannot be drawn', () => {
  const block = (data: unknown) => render(<BlockFrame block={checkBoard({ blocks: [data] }).blocks[0]!} />)

  it('shows the error state naming the series whose length does not match', () => {
    block({ ...chart('line', one(1, 2, 3)), series: [{ name: 'Revenue', values: [1, 2, 3] }, { name: 'Cost', values: [1, 2] }] })
    const alert = screen.getByRole('alert').textContent
    expect(alert).toContain('This chart could not be drawn')
    expect(alert).toContain('series[1].values "Cost" has 2 values but there are 3 labels')
    expect(screen.queryByRole('slider')).toBeNull()
  })

  it('shows the empty message when every value is missing', () => {
    block(chart('line', one(null, null)))
    expect(screen.getByText('There is nothing to show here yet.')).toBeTruthy()
    expect(screen.queryByRole('slider')).toBeNull()
  })

  it('draws a good chart under its title', () => {
    block(chart('bar', one(1, 2), { title: 'Sales by month' }))
    expect(screen.getByRole('heading').textContent).toBe('Sales by month')
    expect(screen.getByRole('slider', { name: 'Sales by month: values at each point' })).toBeTruthy()
  })

  it('shows markup in a name or label as text', () => {
    draw(chart('line', [{ name: '<b>Sales</b>', values: [1, 2] }], { labels: ['<i>Jan</i>', 'Feb'] }))
    expect(legend()).toEqual(['<b>Sales</b>'])
    expect(picture().querySelector('b, i')).toBeNull()
  })
})

const MONEY = chart(
  'line',
  [
    { name: 'Revenue', values: [31000, 34500.5, 33200, null, 41800, 48250] },
    { name: 'Cost', values: [22000, 22400, 24100, 23800, 25200, 26100] }
  ],
  { format: 'currency', currency: 'USD' }
)

describe('exact values by keyboard', () => {
  it('reads the first point on focus, and the next one with each arrow key', async () => {
    const user = userEvent.setup()
    draw(MONEY)
    expect(readout()).toBeNull()
    await user.tab()
    await user.tab()
    expect(document.activeElement).toBe(frame())
    expect(readoutRows()).toEqual(['Jan', ['Revenue', '$31,000'], ['Cost', '$22,000']])
    expect(frame().getAttribute('aria-valuetext')).toBe('Jan: Revenue $31,000; Cost $22,000')

    await user.keyboard('{ArrowRight}')
    expect(readoutRows()).toEqual(['Feb', ['Revenue', '$34,500.50'], ['Cost', '$22,400']])
    expect(frame().getAttribute('aria-valuetext')).toBe('Feb: Revenue $34,500.50; Cost $22,400')
    expect(frame().getAttribute('aria-valuenow')).toBe('2')

    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(readoutRows()).toEqual(['Apr', ['Revenue', '–'], ['Cost', '$23,800']])
    expect(frame().getAttribute('aria-valuetext')).toBe('Apr: Revenue no value; Cost $23,800')

    await user.keyboard('{ArrowLeft}')
    expect(frame().getAttribute('aria-valuetext')).toBe('Mar: Revenue $33,200; Cost $24,100')
  })

  it('stops at each end, and jumps there with Home and End', async () => {
    const user = userEvent.setup()
    draw(MONEY)
    focus()
    await user.keyboard('{ArrowLeft}')
    expect(frame().getAttribute('aria-valuenow')).toBe('1')
    await user.keyboard('{End}')
    expect(frame().getAttribute('aria-valuenow')).toBe('6')
    expect(frame().getAttribute('aria-valuemax')).toBe('6')
    expect(readoutRows()[0]).toBe('Jun')
    await user.keyboard('{ArrowRight}')
    expect(readoutRows()[0]).toBe('Jun')
    await user.keyboard('{Home}')
    expect(readoutRows()[0]).toBe('Jan')
  })

  it('moves one point for each key when held keys arrive together', () => {
    draw(MONEY)
    focus()
    act(() => {
      for (let i = 0; i < 3; i++) frame().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    })
    expect(readoutRows()[0]).toBe('Apr')
  })

  it('leaves other keys alone', async () => {
    const user = userEvent.setup()
    draw(MONEY)
    focus()
    await user.keyboard('{ArrowDown}a{Enter}')
    expect(readoutRows()[0]).toBe('Jan')
  })

  it('highlights the point being read', async () => {
    const user = userEvent.setup()
    draw(MONEY)
    const shape = layout(MONEY, DEFAULT_WIDTH)
    focus()
    await user.keyboard('{ArrowRight}')
    expect(number(picture().querySelector('.inlay-chart-guide')!, 'x1')).toBe(shape.xs[1])
    expect(all('.inlay-chart-mark[data-active]')).toHaveLength(2)
    expect(picture().querySelector('.inlay-chart-label[data-active]')!.textContent).toBe('Feb')
    // A missing value gets no highlight of its own.
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(all('.inlay-chart-mark[data-active]')).toHaveLength(1)
  })

  it('highlights the whole point in a bar chart', async () => {
    const user = userEvent.setup()
    const data = chart('bar', one(4, 8, 6))
    draw(data)
    const shape = layout(data, DEFAULT_WIDTH)
    focus()
    await user.keyboard('{End}')
    const band = picture().querySelector('.inlay-chart-band')!
    expect(number(band, 'x')).toBeCloseTo(shape.xs[2]! - shape.band / 2, 1)
    expect(readoutRows()).toEqual(['Mar', ['Sales', '6']])
  })

  it('puts the readout away when focus leaves', async () => {
    const user = userEvent.setup()
    draw(MONEY)
    focus()
    expect(readout()).toBeTruthy()
    await user.tab()
    expect(readout()).toBeNull()
    expect(picture().querySelector('.inlay-chart-guide')).toBeNull()
  })

  it('describes a point in words', () => {
    expect(describePoint(chart('bar', one(12.5, null), { format: 'percent' }), 0)).toBe('Jan: Sales 12.5%')
    expect(describePoint(chart('bar', one(12.5, null), { format: 'percent' }), 1)).toBe('Feb: Sales no value')
  })
})

describe('exact values by pointer and touch', () => {
  const shape = layout(MONEY, DEFAULT_WIDTH)

  it('reads the point nearest the pointer, with every series value', () => {
    draw(MONEY)
    fireEvent.pointerMove(frame(), { clientX: shape.xs[2]! + shape.band * 0.4, pointerType: 'mouse' })
    expect(readoutRows()).toEqual(['Mar', ['Revenue', '$33,200'], ['Cost', '$24,100']])
    fireEvent.pointerMove(frame(), { clientX: shape.xs[2]! + shape.band * 0.6, pointerType: 'mouse' })
    expect(readoutRows()[0]).toBe('Apr')
  })

  it('reads the first and last points from beyond either end', () => {
    draw(MONEY)
    fireEvent.pointerMove(frame(), { clientX: -40, pointerType: 'mouse' })
    expect(readoutRows()[0]).toBe('Jan')
    fireEvent.pointerMove(frame(), { clientX: DEFAULT_WIDTH + 400, pointerType: 'mouse' })
    expect(readoutRows()[0]).toBe('Jun')
  })

  it('puts the readout away when the mouse leaves', () => {
    draw(MONEY)
    fireEvent.pointerMove(frame(), { clientX: shape.xs[1], pointerType: 'mouse' })
    expect(readout()).toBeTruthy()
    fireEvent.pointerLeave(frame(), { pointerType: 'mouse' })
    expect(readout()).toBeNull()
  })

  it('reads a point on a tap, and keeps it after the finger lifts', () => {
    draw(MONEY)
    fireEvent.pointerDown(frame(), { clientX: shape.xs[4], pointerType: 'touch' })
    expect(readoutRows()).toEqual(['May', ['Revenue', '$41,800'], ['Cost', '$25,200']])
    fireEvent.pointerLeave(frame(), { pointerType: 'touch' })
    expect(readoutRows()[0]).toBe('May')
  })

  it('finds the bar group under the pointer', () => {
    const data = chart('bar', one(4, 8, 6))
    const bar = layout(data, DEFAULT_WIDTH)
    draw(data)
    fireEvent.pointerMove(frame(), { clientX: bar.left + bar.band * 1.02, pointerType: 'mouse' })
    expect(readoutRows()[0]).toBe('Feb')
    fireEvent.pointerMove(frame(), { clientX: bar.left + bar.band * 1.98, pointerType: 'mouse' })
    expect(readoutRows()[0]).toBe('Feb')
  })
})

describe('the readout stays inside the block', () => {
  /** The readout's left and right edges for a readout as wide as it is allowed to be, or `wide` if that is less. */
  function edges(x: number, width: number, wide: number) {
    const { side, style } = readoutPlace(x, width)
    const size = Math.min(wide, typeof style.maxWidth === 'number' ? style.maxWidth : width)
    if (side === 'after') return [style.left as number, (style.left as number) + size]
    if (side === 'before') return [width - (style.right as number) - size, width - (style.right as number)]
    const share = parseFloat(style.left as string) / 100
    return [share * width - share * size, share * width - share * size + size]
  }

  it('never passes either edge, for any point, chart width or readout width', () => {
    for (const width of [160, 240, 320, 420, DEFAULT_WIDTH, 900]) {
      for (const wide of [80, 180, 400, 2000]) {
        for (let x = 0; x <= width; x += width / 40) {
          const [left, right] = edges(x, width, wide)
          expect(left, `left edge at ${x} of ${width}`).toBeGreaterThanOrEqual(-0.01)
          expect(right, `right edge at ${x} of ${width}`).toBeLessThanOrEqual(width + 0.01)
        }
      }
    }
  })

  it('sits beside the point on the roomier side when there is room', () => {
    expect(readoutPlace(100, 560)).toEqual({ side: 'after', style: { left: 112, maxWidth: 448 } })
    expect(readoutPlace(500, 560)).toEqual({ side: 'before', style: { right: 72, maxWidth: 488 } })
  })

  it('slides across the top where neither side has room, flush with the end it is nearest', () => {
    expect(readoutPlace(150, 300).style).toEqual({ left: '50%', maxWidth: '100%', transform: 'translateX(-50%)' })
    expect(readoutPlace(0, 180).style).toEqual({ left: '0%', maxWidth: '100%', transform: 'translateX(-0%)' })
    expect(readoutPlace(180, 180).style).toEqual({ left: '100%', maxWidth: '100%', transform: 'translateX(-100%)' })
    // The ends of the same narrow chart have room on one side.
    expect(readoutPlace(0, 300).side).toBe('after')
    expect(readoutPlace(300, 300).side).toBe('before')
  })

  it('moves to the bottom of a narrow chart when the values being read are near the top', () => {
    expect(readoutPlace(150, 300, true).style).toEqual({ left: '50%', maxWidth: '100%', transform: 'translateX(-50%)', top: 'auto', bottom: 24 })
    // Beside the point it covers nothing being read, so it stays at the top.
    expect(readoutPlace(100, 560, true).style).toEqual({ left: 112, maxWidth: 448 })
  })

  it('places the drawn readout at the first and last points from the same sums', async () => {
    const user = userEvent.setup()
    draw(MONEY)
    const shape = layout(MONEY, DEFAULT_WIDTH)
    focus()
    const first = readout() as HTMLElement
    expect(first.dataset.side).toBe('after')
    expect(first.style.left).toBe(`${shape.xs[0]! + 12}px`)
    expect(first.style.maxWidth).toBe(`${DEFAULT_WIDTH - shape.xs[0]! - 12}px`)
    expect(first.style.right).toBe('')
    await user.keyboard('{End}')
    const last = readout() as HTMLElement
    expect(last.dataset.side).toBe('before')
    expect(parseFloat(last.style.right)).toBeCloseTo(DEFAULT_WIDTH - shape.xs[5]! + 12, 1)
    expect(parseFloat(last.style.maxWidth)).toBeCloseTo(shape.xs[5]! - 12, 1)
    expect(last.style.left).toBe('')
  })

  it('is left to the chart for screen readers, which read the same words from its value text', () => {
    draw(MONEY)
    focus()
    expect(readout()!.getAttribute('aria-hidden')).toBe('true')
    expect(picture().getAttribute('aria-hidden')).toBe('true')
  })
})

describe('data as a table', () => {
  const body = () => screen.getAllByRole('row').map(row => [...row.children].map(cell => cell.textContent))

  it('shows the same labels and values as a table, and goes back to the chart', async () => {
    const user = userEvent.setup()
    draw(MONEY)
    expect(screen.queryByRole('table')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Show data' }))
    expect(body()).toEqual([
      ['Label', 'Revenue', 'Cost'],
      ['Jan', '$31,000', '$22,000'],
      ['Feb', '$34,500.50', '$22,400'],
      ['Mar', '$33,200', '$24,100'],
      ['Apr', '–No value', '$23,800'],
      ['May', '$41,800', '$25,200'],
      ['Jun', '$48,250', '$26,100']
    ])
    expect(screen.getAllByRole('rowheader').map(cell => cell.textContent)).toEqual(MONEY.labels)
    expect(screen.queryByRole('slider')).toBeNull()
    expect(screen.queryByRole('list')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Show chart' }))
    expect(screen.queryByRole('table')).toBeNull()
    expect(frame()).toBeTruthy()
    expect(legend()).toEqual(['Revenue', 'Cost'])
  })

  it('opens by keyboard and keeps focus on the button', async () => {
    const user = userEvent.setup()
    draw(chart('bar', one(12.5, -3), { format: 'percent', title: 'Growth' }))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Show data' }))
    await user.keyboard('{Enter}')
    expect(body()).toEqual([['Label', 'Sales'], ['Jan', '12.5%'], ['Feb', '-3%']])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Show chart' }))
    expect(screen.getByRole('region', { name: 'Growth data' })).toBeTruthy()
  })

  it('holds every point of the largest chart', async () => {
    const user = userEvent.setup()
    const labels = Array.from({ length: 60 }, (_, i) => `Day ${i + 1}`)
    draw(chart('line', [1, 2, 3, 4].map(n => ({ name: `S${n}`, values: labels.map((_, i) => i * n) })), { labels }))
    await user.click(screen.getByRole('button', { name: 'Show data' }))
    expect(body()).toHaveLength(61)
    expect(body()[60]).toEqual(['Day 60', '59', '118', '177', '236'])
  })
})
