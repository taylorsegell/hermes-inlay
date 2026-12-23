import * as z from 'zod'
import type { BlockDefinition } from './define.ts'

/** The most blocks one board holds, counting those inside containers. */
export const MAX_BLOCKS = 12

/** How many containers may sit inside one another: tabs holding columns holding a section. */
export const MAX_DEPTH = 3

/**
 * Every block. registry.ts fills the list. It lives here so that a container's fields can refer to
 * "any block" without importing the registry, which imports the containers.
 */
export const registered: BlockDefinition[] = []

const anyBlock = z
  .lazy(() => z.union(registered.map(block => block.schema) as [z.ZodType, ...z.ZodType[]]))
  .meta({ id: 'block' })

/**
 * The field for one slot: a list of whole blocks. Zod reads it lazily, because a container can hold itself.
 * Pass `least` as 0 only when the block's own rules refuse an empty list with a clearer message.
 */
export const blockList = (least = 1) => (least ? z.array(anyBlock).min(least) : z.array(anyBlock)).max(MAX_BLOCKS)

/** Stands for "each item of the list" in a slot's path. */
const EACH = null

/** 'tabs[].blocks' → ['tabs', EACH, 'blocks'] */
const parts = (pattern: string): (string | typeof EACH)[] =>
  pattern.split('.').flatMap(part => (part.endsWith('[]') ? [part.slice(0, -2), EACH] : [part]))

/** True when `path` points at or into a child, such as ['children', 0, 'metrics'] for the slot 'children'. */
export function insideSlot(patterns: readonly string[], path: readonly PropertyKey[]): boolean {
  return patterns.some(pattern => {
    const slot = parts(pattern)
    return (
      typeof path[slot.length] === 'number' &&
      slot.every((part, i) => (part === EACH ? typeof path[i] === 'number' : path[i] === part))
    )
  })
}

/**
 * The lists of children a container holds, each under the path the agent wrote it at:
 * 'tabs[].blocks' → [{ name: 'tabs[0].blocks', blocks: […] }, { name: 'tabs[1].blocks', blocks: […] }].
 * Anything that is not where the pattern says is skipped, since the block's own check reports it.
 */
export function slotsOf(patterns: readonly string[], value: unknown): { name: string; blocks: unknown[] }[] {
  return patterns.flatMap(pattern => {
    let found = [{ name: '', value }]
    for (const part of parts(pattern)) {
      found = found.flatMap(({ name, value }) => {
        if (part === EACH) return Array.isArray(value) ? value.map((item, i) => ({ name: `${name}[${i}]`, value: item })) : []
        const inner = typeof value === 'object' && value !== null ? (value as Record<string, unknown>)[part] : undefined
        return inner === undefined ? [] : [{ name: name ? `${name}.${part}` : part, value: inner }]
      })
    }
    return found.flatMap(({ name, value }) => (Array.isArray(value) ? [{ name, blocks: value }] : []))
  })
}
