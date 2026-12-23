import { formatNumber, type NumberStyle } from '../../core/format.ts'
import type { Column } from './schema.ts'

export type Cell = string | number | null | undefined
export type Row = Record<string, Cell>
export type Direction = 'ascending' | 'descending'

/** No value at all: null, a key the row does not have, or text with nothing visible in it. */
export function isMissing(value: Cell): value is null | undefined {
  return value === null || value === undefined || (typeof value === 'string' && value.trim() === '')
}

/** Number-like columns sit at the end of the cell so their digits line up. */
export const alignOf = (column: Column): 'start' | 'end' =>
  column.type === 'number' || column.type === 'currency' || column.type === 'percent' ? 'end' : 'start'

const dates = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })

/** A value as the reader sees it: 18400 in a USD column → "$18,400", "2027-01-15" in a date column → "Jan 15, 2027". */
export function formatCell(column: Column, value: string | number, style: NumberStyle = 'auto'): string {
  if (column.type === 'date') {
    const date = new Date(`${value}T00:00:00Z`)
    return Number.isNaN(date.getTime()) ? String(value) : dates.format(date)
  }
  if (column.type === 'text' || typeof value !== 'number') return String(value)
  return formatNumber(value, column.type, column.currency, style)
}

const words = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

/** Compares what the cells hold, never how they are shown. Dates are written YYYY-MM-DD, so they order as text. */
function compare(column: Column, a: string | number, b: string | number): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (column.type === 'date') return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0
  return words.compare(String(a), String(b))
}

/**
 * The rows in order of one column. Rows with no value there stay last in both directions, and rows
 * that tie keep the order they were given in.
 */
export function sortRows<R extends Row>(rows: readonly R[], column: Column, direction: Direction): R[] {
  const turn = direction === 'ascending' ? 1 : -1
  return rows
    .map((row, i) => ({ row, i, value: row[column.key] }))
    .sort((a, b) => {
      const none = Number(isMissing(a.value)) - Number(isMissing(b.value))
      if (none || isMissing(a.value) || isMissing(b.value)) return none || a.i - b.i
      return turn * compare(column, a.value, b.value) || a.i - b.i
    })
    .map(({ row }) => row)
}
