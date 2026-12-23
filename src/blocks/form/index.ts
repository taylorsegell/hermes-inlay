import { defineBlock } from '../../core/define.ts'
import { Form } from './Form.tsx'
import { formRules, formSample, formSchema } from './schema.ts'

export const form = defineBlock({
  type: 'form',
  description:
    'One to eight labelled fields (text, number, select, checkbox) and a send button. The answer comes back as the reader\'s reply in this chat, one "Label: value" line per field. Best when you need several short answers at once.',
  schema: formSchema,
  rules: formRules,
  Component: Form,
  sample: formSample
})
