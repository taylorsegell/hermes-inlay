import { type ReactNode, useId } from 'react'
import type { SectionData } from './schema.ts'

/**
 * A named group. It draws its own title so that the group can be named by it: assistive technology
 * then announces "North region, group" on the way in.
 */
export function Section({ data, depth, slot }: { data: SectionData; depth: number; slot: (name: string) => ReactNode }) {
  const id = useId()
  return (
    <div aria-labelledby={id} className="inlay-section" role="group">
      <div className="inlay-section-head">
        <div aria-level={Math.min(4 + depth, 6)} className="inlay-section-title" id={id} role="heading">
          {data.title}
        </div>
        {data.description && <div className="inlay-note">{data.description}</div>}
      </div>
      {slot('children')}
    </div>
  )
}
