import { defineBlock } from '../../core/define.ts'
import { Actions } from './Actions.tsx'
import { actionsRules, actionsSample, actionsSchema } from './schema.ts'

export const actions = defineBlock({
  type: 'actions',
  description:
    'One to four buttons the reader can click to answer you. A click sends that button\'s message as the reader\'s reply in this chat. Best for a yes or no, or a pick between a few next steps.',
  schema: actionsSchema,
  rules: actionsRules,
  Component: Actions,
  sample: actionsSample
})
