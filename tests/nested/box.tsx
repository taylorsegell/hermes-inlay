// A container for tests only. It is never part of the plugin: the nesting tests add it to the registry.
import * as z from 'zod'
import { defineBlock } from '../../src/core/define.ts'
import { text } from '../../src/core/fields.ts'
import { addBlock } from '../../src/core/registry.ts'
import { blockList } from '../../src/core/slots.ts'

const boxSchema = z.strictObject({
  type: z.literal('box'),
  title: text(120).optional(),
  children: blockList().describe('The blocks inside, in reading order.')
})

export const box = defineBlock({
  type: 'box',
  description: 'For testing only. A plain group of blocks under an optional title.',
  schema: boxSchema,
  slots: ['children'],
  Component: ({ slot }) => <div data-test-box="">{slot('children')}</div>,
  sample: { type: 'box', title: 'Group', children: [{ type: 'metrics', metrics: [{ label: 'Inside', value: 1 }] }] }
})

addBlock(box)
