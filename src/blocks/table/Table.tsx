import { useMemo, useState } from 'react'
import { useNumberStyle } from '../../core/format.ts'
import { alignOf, type Direction, formatCell, isMissing, sortRows } from './cells.ts'
import type { Column, TableData } from './schema.ts'

const ARROWS: Record<Direction, string> = { ascending: 'M6 10V2M2.5 5.5 6 2l3.5 3.5', descending: 'M6 2v8M2.5 6.5 6 10l3.5-3.5' }

interface Sort {
  key: string
  direction: Direction
}

function Value({ column, value }: { column: Column; value: string | number | null | undefined }) {
  const style = useNumberStyle()
  if (isMissing(value)) {
    return (
      <>
        <span aria-hidden="true">–</span>
        <span className="inlay-hidden">No value</span>
      </>
    )
  }
  return <span className="inlay-table-value">{formatCell(column, value, style)}</span>
}

export function Table({ data }: { data: TableData }) {
  const { columns, title } = data
  const [sort, setSort] = useState<Sort | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const sorted = columns.find(column => column.key === sort?.key)

  const rows = useMemo(() => {
    const numbered = data.rows.map((row, i) => ({ row, i }))
    if (!sorted || !sort) return numbered
    // Sort the plain rows, then find each one's number again so React keeps its row.
    const places = new Map(data.rows.map((row, i) => [row, i]))
    return sortRows(data.rows, sorted, sort.direction).map(row => ({ row, i: places.get(row) ?? 0 }))
  }, [data.rows, sort, sorted])

  // The first activation sorts low to high, and each one after that reverses it.
  const sortBy = (key: string) =>
    setSort(now => ({ key, direction: now?.key === key && now.direction === 'ascending' ? 'descending' : 'ascending' }))

  return (
    <div className="inlay-table">
      {/* Focusable so the keyboard's arrow keys can scroll a table wider than the board. */}
      <div
        aria-label={title ?? 'Table'}
        className="inlay-table-scroll"
        data-scrolled={scrolled || undefined}
        onScroll={event => setScrolled(event.currentTarget.scrollLeft !== 0)}
        role="region"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              {columns.map(column => {
                const direction = sort?.key === column.key ? sort.direction : undefined
                return (
                  <th aria-sort={direction ?? 'none'} data-align={alignOf(column)} key={column.key} scope="col">
                    <button className="inlay-table-sort" onClick={() => sortBy(column.key)} type="button">
                      <span>{column.label}</span>
                      <svg aria-hidden="true" className="inlay-table-arrow" data-direction={direction} height="12" viewBox="0 0 12 12" width="12">
                        {direction && (
                          <path d={ARROWS[direction]} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
                        )}
                      </svg>
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ row, i }) => (
              <tr key={i}>
                {columns.map((column, at) => {
                  const Cell = at === 0 ? 'th' : 'td'
                  return (
                    <Cell data-align={alignOf(column)} data-type={column.type} key={column.key} scope={at === 0 ? 'row' : undefined}>
                      <Value column={column} value={row[column.key]} />
                    </Cell>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="inlay-hidden" role="status">
        {sorted && sort ? `Sorted by ${sorted.label}, ${sort.direction}` : ''}
      </div>
    </div>
  )
}
