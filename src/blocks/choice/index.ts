import { defineBlock } from '../../core/define.ts'
import { Choice } from './Choice.tsx'
import { choiceRules, choiceSample, choiceSchema } from './schema.ts'

export const choice = defineBlock({
  type: 'choice',
  description:
    'A question with two to eight options and a send button, for one pick or several. The answer comes back as the reader\'s reply in this chat. Best when the options are known and there are more than fit on buttons.',
  schema: choiceSchema,
  rules: choiceRules,
  Component: Choice,
  sample: choiceSample
})
