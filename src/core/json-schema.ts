import * as z from 'zod'
import { text } from './fields.ts'
import { BLOCKS, MAX_BLOCKS, MAX_DEPTH } from './registry.ts'

type Json = Record<string, unknown>

/** Plain JSON Schema that model providers accept: no `$schema`, and `enum` in place of `const`. */
function plain(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(plain)
  if (node === null || typeof node !== 'object') return node
  const out: Json = {}
  for (const [key, value] of Object.entries(node)) {
    if (key === '$schema') continue
    if (key === 'const') out.enum = [value]
    else out[key] = plain(value)
  }
  return out
}

/** One block's fields. A slot stays a reference to `$defs.block`, which `parameters` defines once. */
function blockSchema(block: (typeof BLOCKS)[number]): Json {
  const { $defs: _, ...fields } = plain(z.toJSONSchema(block.schema)) as Json
  return { description: block.description, ...fields }
}

/** What the Python half reads: each block's schema for checking, and the tool's parameters for the agent. */
export function pythonSchema(): Json {
  const blocks = Object.fromEntries(BLOCKS.map(block => [block.type, blockSchema(block)]))
  return {
    blocks,
    // The fields of each container that hold its children, as written in its definition.
    slots: Object.fromEntries(BLOCKS.flatMap(block => (block.slots ? [[block.type, block.slots]] : []))),
    title: plain(z.toJSONSchema(text(120))),
    maxBlocks: MAX_BLOCKS,
    maxDepth: MAX_DEPTH,
    parameters: {
      type: 'object',
      properties: {
        title: { ...(plain(z.toJSONSchema(text(120))) as Json), description: 'Optional heading above the blocks.' },
        blocks: { type: 'array', minItems: 1, maxItems: MAX_BLOCKS, items: { $ref: '#/$defs/block' } }
      },
      required: ['blocks'],
      additionalProperties: false,
      $defs: { block: { anyOf: Object.values(blocks) } }
    }
  }
}
