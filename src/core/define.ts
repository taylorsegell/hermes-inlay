import type { ComponentType, ReactNode } from 'react'
import * as z from 'zod'
import { insideSlot } from './slots.ts'

// Zod can build its checks with `new Function`. Hermes does not need that, so keep it off.
z.config({ jitless: true })

/** Something wrong with a block's data. `field` is a path such as `metrics[0].label`, or '' for the whole block. */
export interface Problem {
  field: string
  message: string
}

export interface BlockDefinition<Data = unknown> {
  type: string
  /** Read by the agent: what the block is for. */
  description: string
  schema: z.ZodType<Data>
  /** Rules JSON Schema cannot express. Each needs a twin in board/blocks/<type>.py. */
  rules?: (data: Data) => Problem[]
  /** Valid data with nothing in it gets the shared empty message. */
  isEmpty?: (data: Data) => boolean
  /**
   * Makes the block a container. Each entry names a field that holds a list of whole blocks, such as
   * 'children', or 'tabs[].blocks' for one list per tab. Declare those fields with `blockList()`.
   */
  slots?: readonly string[]
  /** True when the drawing shows the block's title itself, so the frame around it leaves the title out. */
  ownTitle?: boolean
  /**
   * Missing only while a block's drawing is still being built. A container calls `slot` with the
   * path of one of its lists, such as 'children' or 'tabs[0].blocks', to get those children drawn.
   * `depth` is how many containers the block sits in, for a block that draws its own heading.
   */
  Component?: ComponentType<{ data: Data; slot: (name: string) => ReactNode; depth: number }>
  sample: Data
}

/** Ties a block's fields, checks, sample and drawing together. */
export function defineBlock<Data>(definition: BlockDefinition<Data>): BlockDefinition<Data> {
  return definition
}

/** ['metrics', 0, 'label'] → 'metrics[0].label' */
export function fieldPath(path: readonly PropertyKey[]): string {
  return path.reduce<string>(
    (out, part) => (typeof part === 'number' ? `${out}[${part}]` : out ? `${out}.${String(part)}` : String(part)),
    ''
  )
}

/** Zod's issue in plain words, naming the limit that was broken. */
function explain(issue: z.core.$ZodIssue): string {
  const unit = 'origin' in issue && issue.origin === 'string' ? 'characters' : 'items'
  if (issue.code === 'too_big') return `has more than the limit of ${issue.maximum} ${unit}`
  if (issue.code === 'too_small') return `needs at least ${issue.minimum} ${unit}`
  if (issue.code === 'invalid_value') return `must be one of: ${issue.values.join(', ')}`
  if (issue.code === 'invalid_type') return issue.input === undefined ? 'is missing' : `must be a ${issue.expected}`
  if (issue.code === 'invalid_union') return 'has the wrong kind of value'
  return issue.message
}

function schemaProblems(issues: z.core.$ZodIssue[]): Problem[] {
  return issues.flatMap(issue =>
    issue.code === 'unrecognized_keys'
      ? issue.keys.map(key => ({ field: fieldPath([...issue.path, key]), message: 'is not a field of this block' }))
      : [{ field: fieldPath(issue.path), message: explain(issue) }]
  )
}

/** The object an issue is about. A missing field is a problem of the object that should hold it. */
const placeOf = (issue: z.core.$ZodIssue): readonly PropertyKey[] =>
  issue.input === undefined && issue.path.length ? issue.path.slice(0, -1) : issue.path

/**
 * Orders issues by where they are, an object before what is inside it, and keeps the order of issues
 * in one place. The Python check sorts the same way, so both name a block's problems in the same order.
 */
function byPlace(a: z.core.$ZodIssue, b: z.core.$ZodIssue): number {
  const [here, there] = [placeOf(a), placeOf(b)]
  for (let i = 0; i < Math.min(here.length, there.length); i++) {
    const [left, right] = [String(here[i]), String(there[i])]
    if (left !== right) return left < right ? -1 : 1
  }
  return here.length - there.length
}

export type Checked<Data> = { ok: true; data: Data } | { ok: false; problems: Problem[] }

/**
 * Checks one block's data: the fields first, then the block's own rules. A container's children are
 * left out, because the board checks each child on its own and reports it under its own path.
 */
export function checkBlock<Data>(definition: BlockDefinition<Data>, value: unknown): Checked<Data> {
  const parsed = definition.schema.safeParse(value, { reportInput: true })
  let data = parsed.data
  if (!parsed.success) {
    const { slots = [] } = definition
    const own = parsed.error.issues.filter(issue => !insideSlot(slots, issue.path)).sort(byPlace)
    if (own.length) return { ok: false, problems: schemaProblems(own) }
    data = value as Data
  }
  const problems = definition.rules?.(data as Data) ?? []
  return problems.length ? { ok: false, problems } : { ok: true, data: data as Data }
}
