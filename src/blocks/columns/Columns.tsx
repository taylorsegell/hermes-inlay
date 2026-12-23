import type { ReactNode } from 'react'
import type { ColumnsData } from './schema.ts'

/**
 * Equal columns in the order given. The outer element is what the styles measure, so the columns
 * stack by the width they really have, which inside tabs or another column is less than the board's.
 */
export function Columns({ data, slot }: { data: ColumnsData; slot: (name: string) => ReactNode }) {
  return (
    <div className="inlay-columns">
      <div className="inlay-columns-row" data-count={data.columns.length}>
        {data.columns.map((_, i) => (
          <div className="inlay-column" key={i}>
            {slot(`columns[${i}].blocks`)}
          </div>
        ))}
      </div>
    </div>
  )
}
