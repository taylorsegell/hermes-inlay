import { Button, Skeleton } from '@hermes/plugin-sdk'
import type { ReactNode } from 'react'
import { BLOCKS, MAX_BLOCKS } from './registry.ts'

/** Grey bars standing in for one block: how many is enough to suggest its shape. */
const BARS: Record<string, number> = { metrics: 3, table: 4, chart: 1 }

/** A container gets one plain shape whatever it holds, so nothing moves sideways when its children arrive. */
const CONTAINER = 'container'

/** `shapes` is the tag's hint, such as "metrics,table", so the placeholder looks like what is coming. */
export function Loading({ shapes = '' }: { shapes?: string }) {
  const known = shapes
    .split(',')
    .slice(0, MAX_BLOCKS)
    .flatMap(type => {
      const block = BLOCKS.find(block => block.type === type)
      return block ? [block.slots ? CONTAINER : type] : []
    })
  return (
    <div aria-busy="true" role="status">
      <span className="inlay-hidden">Loading board</span>
      {(known.length ? known : ['metrics']).map((type, i) => (
        <div aria-hidden="true" className="inlay-block" key={i}>
          <div className="inlay-loading" data-shape={type}>
            {Array.from({ length: BARS[type] ?? 1 }, (_, bar) => (
              <Skeleton key={bar} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Empty() {
  return <div className="inlay-note">There is nothing to show here yet.</div>
}

export function Problem({ title, children, onRetry }: { title: string; children?: ReactNode; onRetry?: () => void }) {
  return (
    <div className="inlay-problem" role="alert">
      <div className="inlay-problem-text">
        <div className="inlay-problem-title">{title}</div>
        {children && <div className="inlay-note">{children}</div>}
      </div>
      {onRetry && (
        <Button onClick={onRetry} size="sm" variant="outline">
          Try again
        </Button>
      )}
    </div>
  )
}
