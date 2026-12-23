import * as z from 'zod'
import type { Problem } from '../../core/define.ts'
import { text } from '../../core/fields.ts'

export const MAX_BUTTONS = 4

export const actionsSchema = z.strictObject({
  type: z.literal('actions'),
  title: text(120).optional(),
  prompt: text(200).optional().describe('The question the buttons answer, in one sentence.'),
  buttons: z
    .array(
      z.strictObject({
        label: text(40).describe('A word or two on the button. No two buttons of one block may share a label.'),
        message: text(500).describe(
          'The exact message sent to you as the reader\'s reply when they click. The reader sees it before and after clicking, so write it in their voice, such as "Approve the plan".'
        )
      })
    )
    .min(1)
    .max(MAX_BUTTONS)
    .describe(`1 to ${MAX_BUTTONS} buttons. A click only sends that button's message. It runs nothing.`)
})

export type ActionsData = z.infer<typeof actionsSchema>

/** The twin is in board/blocks/actions.py. */
export function actionsRules({ buttons }: ActionsData): Problem[] {
  const seen = new Set<string>()
  return buttons.flatMap(({ label }, i) => {
    if (seen.has(label)) return [{ field: `buttons[${i}].label`, message: `repeats the label "${label}". Give each button its own label.` }]
    seen.add(label)
    return []
  })
}

export const actionsSample: ActionsData = {
  type: 'actions',
  title: 'Next step',
  prompt: 'Should the report go out today?',
  buttons: [
    { label: 'Send it', message: 'Send the report today.' },
    { label: 'Wait', message: 'Hold the report until I have read it.' }
  ]
}
