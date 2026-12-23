import * as z from 'zod'
import type { Problem } from '../../core/define.ts'
import { text } from '../../core/fields.ts'

export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 8

export const choiceSchema = z.strictObject({
  type: z.literal('choice'),
  title: text(120).optional(),
  question: text(200).describe('The question, in one sentence.'),
  options: z
    .array(text(80))
    .min(MIN_OPTIONS)
    .max(MAX_OPTIONS)
    .describe(`${MIN_OPTIONS} to ${MAX_OPTIONS} options, each worded differently.`),
  multiple: z.boolean().optional().describe('True lets the reader pick several options. Leave it out for exactly one.')
})

export type ChoiceData = z.infer<typeof choiceSchema>

/** The twin is in board/blocks/choice.py. */
export function choiceRules({ options }: ChoiceData): Problem[] {
  const seen = new Set<string>()
  return options.flatMap((option, i) => {
    if (seen.has(option)) return [{ field: `options[${i}]`, message: `repeats the option "${option}". Give each option its own wording.` }]
    seen.add(option)
    return []
  })
}

/** The message a choice sends: the question, then what was chosen. */
export const choiceMessage = (data: ChoiceData, picked: readonly number[]): string =>
  `${data.question}\nAnswer: ${picked.map(i => data.options[i]).join(', ')}`

export const choiceSample: ChoiceData = {
  type: 'choice',
  title: 'Regions',
  question: 'Which regions should the report cover?',
  options: ['North', 'South', 'East', 'West'],
  multiple: true
}
