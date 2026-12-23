import * as z from 'zod'
import { text } from '../../core/fields.ts'

export const TONES = ['info', 'good', 'warning', 'bad'] as const
export type Tone = (typeof TONES)[number]

/** What a screen reader says before the message, and what the text version starts with. The twin is in board/blocks/callout.py. */
export const TONE_LABELS: Record<Tone, string> = { info: 'Note', good: 'Good news', warning: 'Warning', bad: 'Problem' }

export const calloutSchema = z.strictObject({
  type: z.literal('callout'),
  tone: z.enum(TONES).describe('info for a note, good for good news, warning for a risk, bad for a problem.'),
  title: text(120).optional(),
  message: text(500).describe('One or two plain sentences. Markdown and HTML are shown as written.')
})

export type CalloutData = z.infer<typeof calloutSchema>

export const calloutSample: CalloutData = {
  type: 'callout',
  tone: 'warning',
  title: 'Renewal at risk',
  message: 'Contoso has not replied since the price change. Their contract ends on 15 January.'
}
