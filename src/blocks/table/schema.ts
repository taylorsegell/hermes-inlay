import * as z from 'zod'
import type { Problem } from '../../core/define.ts'
import { currencyCode, text } from '../../core/fields.ts'

export const tableSchema = z.strictObject({
  type: z.literal('table'),
  title: text(120).optional(),
  columns: z
    .array(
      z.strictObject({
        key: z.string().max(40).regex(/^[A-Za-z][A-Za-z0-9_]*$/, 'must start with a letter and use only letters, digits and _'),
        label: text(60),
        type: z
          .enum(['text', 'number', 'currency', 'percent', 'date'])
          .describe('For percent, 12.5 means 12.5%. Dates are written YYYY-MM-DD.'),
        currency: currencyCode.optional()
      })
    )
    .min(1)
    .max(8),
  rows: z
    .array(z.record(z.string(), z.union([z.number(), z.string().max(500), z.null()])))
    .max(100)
    .describe('One object per row, keyed by column key. Use null for a missing value.')
})

export type TableData = z.infer<typeof tableSchema>
export type Column = TableData['columns'][number]

/** A real calendar date written YYYY-MM-DD. */
export function isDate(value: string): boolean {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) || value.startsWith('0000')) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

function cellProblem(column: Column, value: string | number | null | undefined): string | null {
  if (value === null || value === undefined || column.type === 'text') return null
  if (column.type === 'date') return typeof value === 'string' && isDate(value) ? null : 'must be a date written YYYY-MM-DD'
  return typeof value === 'number' ? null : 'must be a number'
}

export function tableRules({ columns, rows }: TableData): Problem[] {
  const problems: Problem[] = []
  const byKey = new Map<string, Column>()
  columns.forEach((column, i) => {
    if (byKey.has(column.key)) problems.push({ field: `columns[${i}].key`, message: 'repeats an earlier column key' })
    else byKey.set(column.key, column)
    if (column.type === 'currency' && !column.currency) {
      problems.push({ field: `columns[${i}].currency`, message: 'is required when type is currency' })
    }
  })
  rows.forEach((row, i) => {
    for (const [key, value] of Object.entries(row)) {
      const column = byKey.get(key)
      const message = column ? cellProblem(column, value) : 'does not match any column key'
      if (message) problems.push({ field: `rows[${i}].${key}`, message })
    }
  })
  return problems
}

export const tableSample: TableData = {
  type: 'table',
  title: 'Top accounts',
  columns: [
    { key: 'account', label: 'Account', type: 'text' },
    { key: 'revenue', label: 'Revenue', type: 'currency', currency: 'USD' },
    { key: 'growth', label: 'Growth', type: 'percent' },
    { key: 'renewal', label: 'Renewal', type: 'date' }
  ],
  rows: [
    { account: 'Northwind', revenue: 18400, growth: 12.5, renewal: '2027-01-15' },
    { account: 'Contoso', revenue: 9200, growth: -3.1, renewal: null },
    { account: 'Fabrikam', revenue: 20650, growth: 8, renewal: '2027-03-01' }
  ]
}
