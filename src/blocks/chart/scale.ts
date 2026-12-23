import { language, type NumberKind, type NumberStyle, withMarks } from '../../core/format.ts'
import type { ChartData } from './schema.ts'

export type Kind = ChartData['kind']
export type Values = readonly (number | null)[]

/** The value axis: where it starts and ends, and the round numbers that get a grid line. */
export interface ValueAxis {
  min: number
  max: number
  ticks: number[]
}

/** 0.83 → 1, 1.7 → 2, 2.3 → 2.5, 430 → 500: the next step size that reads as a round number. */
function roundStep(rough: number): number {
  const power = 10 ** Math.floor(Math.log10(rough))
  const part = rough / power
  return (part <= 1 ? 1 : part <= 2 ? 2 : part <= 2.5 ? 2.5 : part <= 5 ? 5 : 10) * power
}

/** Removes the stray digits that sums such as 0.1 * 3 leave behind. */
const tidy = (value: number) => Number(value.toPrecision(12))

/**
 * The value axis for every series together. A bar chart always includes zero, because a bar's length
 * is its value. A line chart follows its data, so it includes zero only when the data crosses it.
 */
export function valueAxis(series: readonly Values[], kind: Kind, lines = 4): ValueAxis {
  const values = series.flat().filter((value): value is number => value !== null && Number.isFinite(value))
  let low = values.length ? Math.min(...values) : 0
  let high = values.length ? Math.max(...values) : 1
  if (kind === 'bar') {
    low = Math.min(low, 0)
    high = Math.max(high, 0)
  }
  if (low === high) {
    // Flat data has no span of its own, so give it one around the value. A bar chart already
    // reaches zero, so it gets here only when every value is zero.
    const room = low === 0 ? 1 : Math.abs(low) / 2
    if (low !== 0) low -= room
    high += room
  }
  const step = roundStep((high - low) / lines)
  const first = Math.floor(tidy(low / step))
  const last = Math.ceil(tidy(high / step))
  const ticks = Array.from({ length: last - first + 1 }, (_, i) => tidy((first + i) * step))
  return { min: ticks[0]!, max: ticks[ticks.length - 1]!, ticks }
}

/** A tick's label, kept short: 48000 in USD → "$48K", 2500000 → "2.5M", 12.5 as percent → "12.5%". */
export function formatTick(value: number, kind: NumberKind = 'number', currency?: string, numbers: NumberStyle = 'auto'): string {
  const size = Math.abs(value)
  const digits: Intl.NumberFormatOptions =
    size > 0 && size < 0.01 ? { maximumSignificantDigits: 2 } : { minimumFractionDigits: 0, maximumFractionDigits: 2 }
  const style: Intl.NumberFormatOptions = kind === 'currency' && currency ? { style: 'currency', currency } : {}
  return withMarks(new Intl.NumberFormat(language(), { notation: 'compact', ...style, ...digits }), value, numbers) + (kind === 'percent' ? '%' : '')
}

/** A line as SVG path data. A missing value ends the stroke, and the next value starts a new one. */
export function linePath(points: readonly ({ x: number; y: number } | null)[]): string {
  let path = ''
  let drawing = false
  for (const point of points) {
    if (point) path += `${drawing ? 'L' : 'M'}${round(point.x)} ${round(point.y)}`
    drawing = point !== null
  }
  return path
}

/** A value with no value on either side has no stroke to sit on, so it needs a mark of its own. */
export function standsAlone(values: Values, i: number): boolean {
  return values[i] !== null && (values[i - 1] ?? null) === null && (values[i + 1] ?? null) === null
}

export const round = (value: number) => Math.round(value * 100) / 100
export const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), Math.max(low, high))

// Text cannot be measured before it is drawn, so widths are estimated a little on the wide side.
const CHARACTER = 7.5
export const textWidth = (text: string) => text.length * CHARACTER

const LONGEST_LABEL = 14
export const shortLabel = (label: string) => (label.length > LONGEST_LABEL ? `${label.slice(0, LONGEST_LABEL - 1).trimEnd()}…` : label)

export const HEIGHT = 220
export const NARROW_HEIGHT = 180
const NARROW = 360
const TOP = 10
/** The room under the data for the labels. */
export const BOTTOM = 24
const RIGHT = 8
export const TICK_GAP = 8
const LABEL_GAP = 12
/** Room at each end of a line chart, so the first and last marks are not cut in half. */
const INSET = 8
const WIDEST_BAR = 28
/** Bars thinner than this are drawn plain. */
export const FINE_BAR = 4

export interface Layout {
  width: number
  height: number
  /** The edges of the area the data is drawn in. */
  left: number
  right: number
  top: number
  bottom: number
  axis: ValueAxis
  ticks: { value: number; y: number; text: string }[]
  /** The middle of each point, left to right. */
  xs: number[]
  /** How much width each point has to itself. */
  band: number
  /** The labels under the axis that fit without touching, each held inside the chart's width. */
  labels: { i: number; x: number; text: string }[]
  /** Bar charts only: the left edge of a series' bar within a point, and the bar's width. */
  bar: { offset: (series: number) => number; width: number }
  y: (value: number) => number
  /** The point nearest to a distance from the chart's left edge. */
  nearest: (x: number) => number
}

export function layout(data: ChartData, width: number, numbers: NumberStyle = 'auto'): Layout {
  const { kind, labels, series, format, currency } = data
  const count = labels.length
  const height = width < NARROW ? NARROW_HEIGHT : HEIGHT
  const axis = valueAxis(series.map(({ values }) => values), kind, height === HEIGHT ? 4 : 3)
  const texts = axis.ticks.map(value => formatTick(value, format, currency, numbers))
  const left = Math.max(...texts.map(textWidth)) + TICK_GAP + 2
  const right = Math.max(left + 1, width - RIGHT)
  const top = TOP
  const bottom = height - BOTTOM
  const y = (value: number) => round(bottom - ((value - axis.min) / (axis.max - axis.min)) * (bottom - top))

  const inner = right - left
  const band = kind === 'bar' ? inner / count : (inner - INSET * 2) / Math.max(count - 1, 1)
  const xs = labels.map((_, i) => round(kind === 'bar' ? left + band * (i + 0.5) : left + INSET + band * i))

  const short = labels.map(shortLabel)
  const widest = Math.max(...short.map(textWidth))
  const every = Math.max(1, Math.ceil((widest + LABEL_GAP) / band))
  const shown = short.flatMap((text, i) => {
    if (i % every) return []
    const half = textWidth(text) / 2
    return [{ i, text, x: round(clamp(xs[i]!, half, width - half)) }]
  })

  const group = Math.min(band * (band < 12 ? 0.9 : 0.72), WIDEST_BAR * series.length)
  const barWidth = group / series.length
  return {
    width,
    height,
    left,
    right,
    top,
    bottom,
    axis,
    ticks: axis.ticks.map((value, i) => ({ value, y: y(value), text: texts[i]! })),
    xs,
    band,
    labels: shown,
    bar: { offset: at => round(-group / 2 + barWidth * at), width: round(barWidth) },
    y,
    nearest: x => clamp(kind === 'bar' ? Math.floor((x - left) / band) : Math.round((x - left - INSET) / band), 0, count - 1)
  }
}
