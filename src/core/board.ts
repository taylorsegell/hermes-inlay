import { type BlockDefinition, checkBlock, type Problem } from './define.ts'
import { text } from './fields.ts'
import { BLOCKS, blockFor, MAX_BLOCKS, MAX_DEPTH } from './registry.ts'
import { slotsOf } from './slots.ts'

/**
 * A board problem. `block` is the top-level block's position from 1, or 0 for the board itself. Inside
 * a container, `field` starts with the path to the child, such as `children[0].metrics[1].value`.
 */
export type BoardProblem = Problem & { block: number }

/** One block's result. `problems` are its own; each child's result sits under the path of its list. */
export type CheckedBlock = (
  | { definition: BlockDefinition; data: unknown; problems?: undefined }
  | { definition?: BlockDefinition; problems: Problem[] }
) & { slots?: Record<string, CheckedBlock[]> }

const BOARD_FIELDS = ['title', 'blocks']

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** `inside` is how many containers the block sits in. `seen` counts every block that is checked. */
function checkOne(value: unknown, inside: number, seen: { count: number }): CheckedBlock {
  seen.count += 1
  const definition = isObject(value) ? blockFor(value.type) : undefined
  if (!definition) {
    return { problems: [{ field: 'type', message: `must be one of: ${BLOCKS.map(block => block.type).join(', ')}` }] }
  }
  if (!definition.slots) {
    const result = checkBlock(definition, value)
    return result.ok ? { definition, data: result.data } : { definition, problems: result.problems }
  }
  if (inside >= MAX_DEPTH) {
    return { definition, problems: [{ field: '', message: `is nested more than ${MAX_DEPTH} containers deep` }] }
  }
  const result = checkBlock(definition, value)
  const slots = Object.fromEntries(
    slotsOf(definition.slots, value).map(({ name, blocks }) => [name, blocks.map(child => checkOne(child, inside + 1, seen))])
  )
  return result.ok ? { definition, data: result.data, slots } : { definition, problems: result.problems, slots }
}

/** A block's problems and then its children's, each child's field under the path to that child. */
function problemsOf(block: CheckedBlock, path = ''): Problem[] {
  const own = (block.problems ?? []).map(({ field, message }) => ({
    field: path && field ? `${path}.${field}` : path || field,
    message
  }))
  const inner = Object.entries(block.slots ?? {}).flatMap(([name, children]) =>
    children.flatMap((child, i) => problemsOf(child, `${path && `${path}.`}${name}[${i}]`))
  )
  return [...own, ...inner]
}

/** Checks a whole board. Each block gets its own result, so one bad block never hides the others. */
export function checkBoard(value: unknown): { title?: string; blocks: CheckedBlock[]; problems: BoardProblem[] } {
  if (!isObject(value) || !Array.isArray(value.blocks) || value.blocks.length < 1 || value.blocks.length > MAX_BLOCKS) {
    return { blocks: [], problems: [{ block: 0, field: 'blocks', message: `must be a list of 1 to ${MAX_BLOCKS} blocks` }] }
  }
  const title = text(120).optional().safeParse(value.title)
  const seen = { count: 0 }
  const blocks = value.blocks.map(block => checkOne(block, 0, seen))
  const problems: BoardProblem[] = title.success ? [] : [{ block: 0, field: 'title', message: 'must be text of up to 120 characters' }]
  // A board holds a title and blocks. How it looks is the reader's choice, so a theme, color or style is refused.
  for (const field of Object.keys(value)) {
    if (!BOARD_FIELDS.includes(field)) problems.push({ block: 0, field, message: 'is not a field of a board' })
  }
  if (seen.count > MAX_BLOCKS) {
    const message = `holds ${seen.count} blocks counting those inside containers, the limit is ${MAX_BLOCKS}`
    problems.push({ block: 0, field: 'blocks', message })
  }
  blocks.forEach((block, i) => problemsOf(block).forEach(problem => problems.push({ block: i + 1, ...problem })))
  return { title: title.data, blocks, problems }
}
