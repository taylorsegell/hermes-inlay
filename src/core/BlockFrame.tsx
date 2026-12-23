import { Component, type ReactNode } from 'react'
import { PathContext } from './answer.tsx'
import type { CheckedBlock } from './board.ts'
import { Empty, Problem } from './states.tsx'

/** Keeps a drawing that fails from taking the rest of the board with it. */
class Contain extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** One of a container's lists of children. Each child keeps its own error state, as a top-level block does. */
function Slot({ blocks, depth, path }: { blocks: CheckedBlock[]; depth: number; path: string }) {
  return (
    <div className="inlay-slot">
      {blocks.map((block, i) => (
        <BlockFrame block={block} depth={depth} key={i} path={`${path}[${i}]`} />
      ))}
    </div>
  )
}

function Contents({ block, depth, path }: { block: CheckedBlock; depth: number; path: string }) {
  const failed = `This ${block.definition?.type ?? 'block'} could not be drawn`
  if (block.problems) {
    const [first] = block.problems
    return <Problem title={failed}>{first && `${first.field || 'data'} ${first.message}`}</Problem>
  }
  const { data, definition } = block
  const { Component: Drawing, isEmpty } = definition
  if (!Drawing) return <Problem title={failed}>This version of Hermes Inlay has no drawing for it yet.</Problem>
  if (isEmpty?.(data)) return <Empty />
  return (
    <Contain fallback={<Problem title={failed}>Something went wrong while drawing it.</Problem>}>
      <Drawing data={data} depth={depth} slot={name => <Slot blocks={block.slots?.[name] ?? []} depth={depth + 1} path={`${path}.${name}`} />} />
    </Contain>
  )
}

/**
 * `depth` is how many containers the block sits in, which lowers its heading by that many levels. `path` is
 * where the block sits in its board, such as blocks[1].tabs[0].blocks[2], and names its saved answer.
 */
export function BlockFrame({ block, depth = 0, path = '' }: { block: CheckedBlock; depth?: number; path?: string }) {
  const title = block.problems || block.definition.ownTitle ? undefined : (block.data as { title?: string }).title
  return (
    <div className="inlay-block">
      {title && (
        <div aria-level={Math.min(4 + depth, 6)} className="inlay-title" role="heading">
          {title}
        </div>
      )}
      <PathContext.Provider value={path}>
        <Contents block={block} depth={depth} path={path} />
      </PathContext.Provider>
    </div>
  )
}
