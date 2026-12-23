import * as z from 'zod'
import type { Problem } from '../../core/define.ts'
import { text } from '../../core/fields.ts'

/** The most characters one text block holds. Longer prose belongs in the reply around the board. */
export const TEXT_LIMIT = 2000

export const textSchema = z.strictObject({
  type: z.literal('text'),
  title: text(120).optional(),
  text: z
    .string()
    .regex(/\S/, 'must not be blank')
    .describe(
      `Plain text of up to ${TEXT_LIMIT} characters. A blank line starts a new paragraph and line breaks are kept. ` +
        'Markdown and HTML are shown as written. Put longer prose in the reply itself.'
    )
})

export type TextData = z.infer<typeof textSchema>

/** The limit is a rule and not a field limit, so that the message can say where long prose goes. */
export function textRules({ text }: TextData): Problem[] {
  const length = [...text].length
  return length > TEXT_LIMIT
    ? [{ field: 'text', message: `has ${length} characters, the limit is ${TEXT_LIMIT}. Put long prose in the reply itself.` }]
    : []
}

/** The text as paragraphs: a blank line ends one. Line breaks inside a paragraph stay in it. */
export function paragraphs(text: string): string[] {
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map(paragraph => paragraph.replace(/^\n+|\s+$/g, ''))
    .filter(paragraph => /\S/.test(paragraph))
}

export const textSample: TextData = {
  type: 'text',
  title: 'What changed',
  text: 'Revenue rose for the third week in a row, led by renewals in the north region.\n\nTwo things to watch:\nsupport tickets are up 9%\nthe launch moved to March'
}
