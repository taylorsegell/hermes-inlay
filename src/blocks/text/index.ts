import { defineBlock } from '../../core/define.ts'
import { textRules, textSample, textSchema } from './schema.ts'
import { Text } from './Text.tsx'

export const text = defineBlock({
  type: 'text',
  description: 'One or more paragraphs of plain text. Best for a short explanation beside the data; longer prose belongs in the reply.',
  schema: textSchema,
  rules: textRules,
  Component: Text,
  sample: textSample
})
