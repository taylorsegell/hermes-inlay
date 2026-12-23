import * as z from 'zod'
import type { Problem } from '../../core/define.ts'
import { text } from '../../core/fields.ts'
import { blockList } from '../../core/slots.ts'

export const sectionSchema = z.strictObject({
  type: z.literal('section'),
  title: text(120).describe('Names the group. Shown above its blocks.'),
  description: text(200).optional().describe('One line under the title.'),
  // The list may be empty here so that the rule below can say what a section needs.
  children: blockList(0).describe('The blocks in the group, in reading order. At least one.')
})

export type SectionData = z.infer<typeof sectionSchema>

/** The twin is in board/blocks/section.py. */
export function sectionRules({ children }: SectionData): Problem[] {
  return children.length ? [] : [{ field: 'children', message: 'is empty. A section needs at least one block.' }]
}

export const sectionSample: SectionData = {
  type: 'section',
  title: 'North region',
  description: 'Week ending 14 December',
  children: [
    { type: 'metrics', metrics: [{ label: 'Revenue', value: 48250, format: 'currency', currency: 'USD' }, { label: 'New accounts', value: 12 }] },
    { type: 'callout', tone: 'good', message: 'Renewals are ahead of plan.' }
  ]
}
