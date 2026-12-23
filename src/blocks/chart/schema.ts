import * as z from 'zod'
import type { Problem } from '../../core/define.ts'
import { currencyCode, numberFormat, text } from '../../core/fields.ts'

export const chartSchema = z.strictObject({
  type: z.literal('chart'),
  kind: z.enum(['line', 'bar']).describe('Use line for change over time and bar for comparing items.'),
  title: text(120).optional(),
  labels: z.array(text(40)).min(2).max(60).describe('The label of each point, in order.'),
  series: z
    .array(
      z.strictObject({
        name: text(40),
        values: z.array(z.number().nullable()).min(2).max(60).describe('One value per label. Use null for a missing value.')
      })
    )
    .min(1)
    .max(4),
  format: numberFormat.optional(),
  currency: currencyCode.optional()
})

export type ChartData = z.infer<typeof chartSchema>

export function chartRules({ labels, series, format, currency }: ChartData): Problem[] {
  const problems: Problem[] = []
  const names = new Set<string>()
  series.forEach(({ name, values }, i) => {
    if (names.has(name)) problems.push({ field: `series[${i}].name`, message: `repeats the series name "${name}"` })
    names.add(name)
    if (values.length !== labels.length) {
      problems.push({
        field: `series[${i}].values`,
        message: `"${name}" has ${values.length} values but there are ${labels.length} labels`
      })
    }
  })
  if (format === 'currency' && !currency) problems.push({ field: 'currency', message: 'is required when format is currency' })
  return problems
}

export const chartSample: ChartData = {
  type: 'chart',
  kind: 'line',
  title: 'Revenue and cost',
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  series: [
    { name: 'Revenue', values: [31000, 34500, 33200, null, 41800, 48250] },
    { name: 'Cost', values: [22000, 22400, 24100, 23800, 25200, 26100] }
  ],
  format: 'currency',
  currency: 'USD'
}
