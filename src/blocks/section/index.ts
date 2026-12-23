import { defineBlock } from '../../core/define.ts'
import { sectionRules, sectionSample, sectionSchema } from './schema.ts'
import { Section } from './Section.tsx'

export const section = defineBlock({
  type: 'section',
  description: 'A titled group of blocks with an optional one-line description. Best for splitting a long board into named parts.',
  schema: sectionSchema,
  rules: sectionRules,
  slots: ['children'],
  ownTitle: true,
  Component: Section,
  sample: sectionSample
})
