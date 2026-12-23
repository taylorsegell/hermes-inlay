import * as z from 'zod'
import type { Problem } from '../../core/define.ts'
import { text } from '../../core/fields.ts'

export const MAX_FIELDS = 8
export const FIELD_TYPES = ['text', 'number', 'select', 'checkbox'] as const
/** The most characters a reader can type into one field. */
export const MAX_VALUE = 200

export const formSchema = z.strictObject({
  type: z.literal('form'),
  title: text(120).describe('What the form is for. It is the first line of the message the form sends.'),
  fields: z
    .array(
      z.strictObject({
        label: text(60).describe('The name of the field. No two fields of one form may share a label.'),
        type: z.enum(FIELD_TYPES).describe('text for a short line, number, select for one of a list, checkbox for yes or no. There is no password or file field.'),
        required: z.boolean().optional().describe('True when the form cannot be sent without it.'),
        options: z.array(text(80)).min(2).max(8).optional().describe('The list for a select field, 2 to 8 options. Leave it out for other types.')
      })
    )
    .min(1)
    .max(MAX_FIELDS)
    .describe(`1 to ${MAX_FIELDS} fields. Ask for more than that in conversation.`)
})

export type FormData = z.infer<typeof formSchema>
export type FormValue = boolean | string

/** The twin is in board/blocks/form.py. */
export function formRules({ fields }: FormData): Problem[] {
  const seen = new Set<string>()
  return fields.flatMap(({ label, options, type }, i) => {
    const problems: Problem[] = []
    if (seen.has(label)) problems.push({ field: `fields[${i}].label`, message: `repeats the label "${label}". Give each field its own label.` })
    seen.add(label)
    if (type === 'select' && !options) problems.push({ field: `fields[${i}].options`, message: 'is missing. A select field needs two to eight options.' })
    if (type !== 'select' && options) problems.push({ field: `fields[${i}].options`, message: 'is only for a select field.' })
    return problems
  })
}

/** What is wrong with one field's value, in words for the reader, or '' when it can be sent. */
export function fieldProblem(field: FormData['fields'][number], value: FormValue): string {
  if (field.type === 'checkbox') return field.required && value !== true ? `${field.label} must be ticked.` : ''
  const written = String(value).trim()
  if (!written) return field.required ? `${field.label} is required.` : ''
  if (field.type === 'number' && !Number.isFinite(Number(written))) return `${field.label} must be a number.`
  return ''
}

/** The message a form sends: its title, then each label with its value on a line of its own. */
export function formMessage(data: FormData, values: readonly FormValue[]): string {
  const lines = data.fields.map((field, i) => {
    const value = values[i]
    if (field.type === 'checkbox') return `${field.label}: ${value === true ? 'yes' : 'no'}`
    return `${field.label}: ${String(value ?? '').trim() || '(left blank)'}`
  })
  return [data.title, ...lines].join('\n')
}

export const formSample: FormData = {
  type: 'form',
  title: 'Report settings',
  fields: [
    { label: 'Region', type: 'select', options: ['North', 'South', 'East', 'West'], required: true },
    { label: 'Budget', type: 'number' },
    { label: 'Note for the team', type: 'text' },
    { label: 'Include last year', type: 'checkbox' }
  ]
}
