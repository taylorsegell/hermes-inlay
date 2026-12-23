import { Button } from '@hermes/plugin-sdk'
import { type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { formatNumber, type NumberStyle, useFormatNumber, useNumberStyle } from '../../core/format.ts'
import type { Column } from '../table/schema.ts'
import { Table } from '../table/Table.tsx'
import { BOTTOM, clamp, FINE_BAR, type Layout, layout, linePath, round, standsAlone, TICK_GAP } from './scale.ts'
import type { ChartData } from './schema.ts'

/** The width used until the block has been measured, and where nothing can measure it. */
export const DEFAULT_WIDTH = 560
const NARROWEST = 120

// Each series has its own stroke, mark and bar fill, so it can be told apart without its color.
const DASHES = [undefined, '7 4', '1.5 4.5', '9 4 1.5 4'] as const
const SHAPES = ['circle', 'square', 'triangle', 'diamond'] as const
/** A line chart with this many points or fewer gets a mark on every point. */
const MARKED = 16

function Mark({ shape, x, y, r, active }: { shape: (typeof SHAPES)[number]; x: number; y: number; r: number; active?: boolean }) {
  const common = { className: 'inlay-chart-mark', 'data-active': active || undefined }
  if (shape === 'circle') return <circle {...common} cx={x} cy={y} r={r} />
  if (shape === 'square') return <rect {...common} height={round(r * 1.8)} width={round(r * 1.8)} x={round(x - r * 0.9)} y={round(y - r * 0.9)} />
  const d =
    shape === 'triangle'
      ? `M${x} ${round(y - r * 1.2)}L${round(x + r * 1.15)} ${round(y + r * 0.85)}L${round(x - r * 1.15)} ${round(y + r * 0.85)}Z`
      : `M${x} ${round(y - r * 1.3)}L${round(x + r * 1.3)} ${y}L${x} ${round(y + r * 1.3)}L${round(x - r * 1.3)} ${y}Z`
  return <path {...common} d={d} />
}

/** The fills that tell bars apart: plain, stripes, dots, then stripes the other way. */
function BarFills({ id }: { id: string }) {
  return (
    <defs>
      <pattern data-series="2" height="6" id={`${id}-2`} patternTransform="rotate(45)" patternUnits="userSpaceOnUse" width="6">
        <rect className="inlay-chart-wash" height="6" width="6" />
        <rect className="inlay-chart-ink" height="6" width="3" />
      </pattern>
      <pattern data-series="3" height="5" id={`${id}-3`} patternUnits="userSpaceOnUse" width="5">
        <rect className="inlay-chart-wash" height="5" width="5" />
        <circle className="inlay-chart-ink" cx="2.5" cy="2.5" r="1.4" />
      </pattern>
      <pattern data-series="4" height="5" id={`${id}-4`} patternTransform="rotate(-45)" patternUnits="userSpaceOnUse" width="5">
        <rect className="inlay-chart-wash" height="5" width="5" />
        <rect className="inlay-chart-ink" height="5" width="1.5" />
      </pattern>
    </defs>
  )
}

/** A fill cannot be made out on a very thin bar, and only muddies it, so thin bars are plain. */
const plainBars = (data: ChartData, shape: Layout) => data.kind === 'bar' && shape.bar.width < FINE_BAR

const barFill = (id: string, series: number): CSSProperties | undefined => (series ? { fill: `url(#${id}-${series + 1})` } : undefined)

/** A small sample of how one series is drawn, for the legend and the readout. */
function Swatch({ id, kind, plain, series }: { id: string; kind: ChartData['kind']; plain: boolean; series: number }) {
  if (kind === 'bar') {
    return (
      <svg aria-hidden="true" className="inlay-chart-swatch" data-series={series + 1} height="10" viewBox="0 0 10 10" width="10">
        <rect className="inlay-chart-bar" data-filled={series && !plain ? true : undefined} height="10" style={plain ? undefined : barFill(id, series)} width="10" />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" className="inlay-chart-swatch" data-series={series + 1} height="10" viewBox="0 0 26 10" width="26">
      <path className="inlay-chart-line" d="M1 5H25" strokeDasharray={DASHES[series]} />
      <Mark r={3} shape={SHAPES[series]!} x={13} y={5} />
    </svg>
  )
}

function useWidth(frame: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(DEFAULT_WIDTH)
  useLayoutEffect(() => {
    const node = frame.current
    if (!node) return
    const read = () => {
      if (node.clientWidth > 0) setWidth(Math.max(NARROWEST, node.clientWidth))
    }
    read()
    if (typeof ResizeObserver === 'undefined') return
    const watcher = new ResizeObserver(read)
    watcher.observe(node)
    return () => watcher.disconnect()
  }, [frame])
  return width
}

const GAP = 12
const ROOMY = 200

/**
 * Where the readout sits so that it is never wider than the room it has. With room beside the point
 * it sits on the roomier side, so the point stays in view. In a narrow chart it slides across
 * instead: its left edge at the left end, its right edge at the right end, and between in between.
 * There it covers part of the chart, so `low` moves it to the bottom when the values being read are
 * in the top half.
 */
export function readoutPlace(x: number, width: number, low = false): { side: 'after' | 'before' | 'over'; style: CSSProperties } {
  const after = x <= width / 2
  const room = round((after ? width - x : x) - GAP)
  if (room >= ROOMY) {
    return after
      ? { side: 'after', style: { left: round(x + GAP), maxWidth: room } }
      : { side: 'before', style: { right: round(width - x + GAP), maxWidth: room } }
  }
  const share = round(clamp(x / width, 0, 1) * 100)
  const across: CSSProperties = { left: `${share}%`, maxWidth: '100%', transform: `translateX(-${share}%)` }
  return { side: 'over', style: low ? { ...across, top: 'auto', bottom: BOTTOM } : across }
}

const MISSING = '–'

function Readout({ data, id, point, shape }: { data: ChartData; id: string; point: number; shape: Layout }) {
  const format = useFormatNumber()
  const plain = plainBars(data, shape)
  const heights = data.series.flatMap(({ values }) => (typeof values[point] === 'number' ? [shape.y(values[point])] : []))
  const high = heights.reduce((sum, y) => sum + y, 0) / heights.length < (shape.top + shape.bottom) / 2
  const { side, style } = readoutPlace(shape.xs[point]!, shape.width, high)
  return (
    // Hidden from screen readers, which get the same words from the chart's own value text.
    <div aria-hidden="true" className="inlay-chart-readout" data-side={side} style={style}>
      <div className="inlay-chart-readout-label">{data.labels[point]}</div>
      {data.series.map(({ name, values }, n) => {
        const value = values[point] ?? null
        return (
          <div className="inlay-chart-readout-row" key={n}>
            <Swatch id={id} kind={data.kind} plain={plain} series={n} />
            <span className="inlay-chart-readout-name">{name}</span>
            <span className="inlay-chart-readout-value">{value === null ? MISSING : format(value, data.format, data.currency)}</span>
          </div>
        )
      })}
    </div>
  )
}

/** One point in words: "Mar: Revenue $33,200; Cost no value". */
export function describePoint({ labels, series, format, currency }: ChartData, point: number, numbers: NumberStyle = 'auto'): string {
  const values = series.map(({ name, values }) => {
    const value = values[point] ?? null
    return `${name} ${value === null ? 'no value' : formatNumber(value, format, currency, numbers)}`
  })
  return `${labels[point]}: ${values.join('; ')}`
}

function Lines({ data, shape }: { data: ChartData; shape: Layout }) {
  const every = data.labels.length <= MARKED
  return data.series.map(({ values }, n) => (
    <g data-series={n + 1} key={n}>
      <path
        className="inlay-chart-line"
        d={linePath(values.map((value, i) => (value === null ? null : { x: shape.xs[i]!, y: shape.y(value) })))}
        strokeDasharray={DASHES[n]}
      />
      {values.map((value, i) =>
        value !== null && (every || standsAlone(values, i)) ? <Mark key={i} r={every ? 3 : 2.5} shape={SHAPES[n]!} x={shape.xs[i]!} y={shape.y(value)} /> : null
      )}
    </g>
  ))
}

function Bars({ data, id, shape }: { data: ChartData; id: string; shape: Layout }) {
  const zero = shape.y(0)
  const fine = plainBars(data, shape)
  return data.series.map(({ values }, n) => (
    <g data-series={n + 1} key={n}>
      {values.map((value, i) => {
        if (value === null) return null
        const end = shape.y(value)
        // A zero still gets a sliver, so it does not look like a missing value.
        const height = Math.max(Math.abs(end - zero), 1)
        return (
          <rect
            className="inlay-chart-bar"
            data-filled={n && !fine ? true : undefined}
            height={round(height)}
            key={i}
            style={fine ? undefined : barFill(id, n)}
            width={shape.bar.width}
            x={round(shape.xs[i]! + shape.bar.offset(n))}
            y={round(value < 0 ? zero : zero - height)}
          />
        )
      })}
    </g>
  ))
}

function Plot({ data, id, shape }: { data: ChartData; id: string; shape: Layout }) {
  const [active, setActive] = useState<number | null>(null)
  const numbers = useNumberStyle()
  const last = data.labels.length - 1
  const point = active === null ? null : Math.min(active, last)
  const { left, right, top, bottom, width, height, axis } = shape

  const read = (event: PointerEvent<HTMLDivElement>) => setActive(shape.nearest(event.clientX - event.currentTarget.getBoundingClientRect().left))
  // A finger lifting off also counts as leaving, and the values it read should stay.
  const leave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'touch' && document.activeElement !== event.currentTarget) setActive(null)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, Home: -last, End: last }[event.key]
    if (step === undefined) return
    event.preventDefault()
    // From the newest state, so held keys that arrive together each move one point.
    setActive(now => clamp(Math.min(now ?? 0, last) + step, 0, last))
  }

  return (
    // A slider is the role screen readers hand the arrow keys to, and they read its value text aloud
    // each time it changes. Its value is the place of the point being read.
    <div
      aria-label={`${data.title ?? (data.kind === 'bar' ? 'Bar chart' : 'Line chart')}: values at each point`}
      aria-valuemax={last + 1}
      aria-valuemin={1}
      aria-valuenow={(point ?? 0) + 1}
      aria-valuetext={describePoint(data, point ?? 0, numbers)}
      className="inlay-chart-frame"
      onBlur={() => setActive(null)}
      onFocus={() => setActive(now => now ?? 0)}
      onKeyDown={onKeyDown}
      onPointerDown={read}
      onPointerLeave={leave}
      onPointerMove={read}
      role="slider"
      tabIndex={0}
    >
      <svg aria-hidden="true" height={height} viewBox={`0 0 ${width} ${height}`} width={width}>
        {data.kind === 'bar' && <BarFills id={id} />}
        {shape.ticks.map(({ value, y, text }) => (
          <g key={value}>
            <line className="inlay-chart-grid" data-base={value === axis.min || undefined} data-zero={(value === 0 && axis.min < 0) || undefined} x1={left} x2={right} y1={y} y2={y} />
            <text className="inlay-chart-tick" dy="0.32em" textAnchor="end" x={left - TICK_GAP} y={y}>
              {text}
            </text>
          </g>
        ))}
        {point !== null &&
          (data.kind === 'bar' ? (
            <rect className="inlay-chart-band" height={bottom - top} width={round(shape.band)} x={round(shape.xs[point]! - shape.band / 2)} y={top} />
          ) : (
            <line className="inlay-chart-guide" x1={shape.xs[point]} x2={shape.xs[point]} y1={top} y2={bottom} />
          ))}
        {data.kind === 'bar' ? <Bars data={data} id={id} shape={shape} /> : <Lines data={data} shape={shape} />}
        {shape.labels.map(({ i, x, text }) => (
          <text className="inlay-chart-label" data-active={i === point || undefined} key={i} textAnchor="middle" x={x} y={height - 6}>
            {text}
          </text>
        ))}
        {point !== null &&
          data.kind === 'line' &&
          data.series.map(({ values }, n) => {
            const value = values[point] ?? null
            return value === null ? null : (
              <g data-series={n + 1} key={n}>
                <Mark active r={4.5} shape={SHAPES[n]!} x={shape.xs[point]!} y={shape.y(value)} />
              </g>
            )
          })}
      </svg>
      {point !== null && <Readout data={data} id={id} point={point} shape={shape} />}
    </div>
  )
}

/** The chart's own labels and values as rows, drawn by the table block so it reads and sorts the same way. */
function DataTable({ data }: { data: ChartData }) {
  const { labels, series, format = 'number', currency, title } = data
  const columns: Column[] = [
    { key: 'label', label: 'Label', type: 'text' },
    ...series.map(({ name }, n): Column => ({ key: `s${n}`, label: name, type: format, ...(currency ? { currency } : {}) }))
  ]
  const rows = labels.map((label, i) => Object.fromEntries([['label', label], ...series.map(({ values }, n) => [`s${n}`, values[i] ?? null])]))
  return <Table data={{ type: 'table', title: `${title ?? 'Chart'} data`, columns, rows }} />
}

export function Chart({ data }: { data: ChartData }) {
  const [asTable, setAsTable] = useState(false)
  const whole = useRef<HTMLDivElement>(null)
  const width = useWidth(whole)
  const numbers = useNumberStyle()
  const shape = useMemo(() => layout(data, width, numbers), [data, width, numbers])
  const id = `inlay-${useId().replace(/[^\w-]/g, '')}`
  return (
    <div className="inlay-chart" data-kind={data.kind} ref={whole}>
      <div className="inlay-chart-head">
        {!asTable && (
          <ul className="inlay-chart-legend">
            {data.series.map(({ name }, n) => (
              <li key={n}>
                <Swatch id={id} kind={data.kind} plain={plainBars(data, shape)} series={n} />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        )}
        <Button className="inlay-chart-toggle" onClick={() => setAsTable(now => !now)} size="sm" variant="ghost">
          {asTable ? 'Show chart' : 'Show data'}
        </Button>
      </div>
      {asTable ? <DataTable data={data} /> : <Plot data={data} id={id} shape={shape} />}
    </div>
  )
}
