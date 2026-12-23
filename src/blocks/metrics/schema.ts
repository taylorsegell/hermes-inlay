import * as z from 'zod'
import type { Problem } from '../../core/define.ts'
import { currencyCode, numberFormat, text } from '../../core/fields.ts'

export const metricsSchema = z.strictObject({
  type: z.literal('metrics'),
  title: text(120).optional(),
  metrics: z
    .array(
      z.strictObject({
        label: text(60),
        value: z.union([z.number(), text(40)]).describe('A number, or short text such as "On track".'),
        format: numberFormat.optional(),
        currency: currencyCode.optional(),
        change: z
          .strictObject({
            value: text(40).describe('The change as it should read, such as "12% vs last week".'),
            direction: z.enum(['up', 'down', 'flat']),
            meaning: z.enum(['good', 'bad', 'neutral']).describe('Whether this change is good news.')
          })
          .optional()
      })
    )
    .min(1)
    .max(6)
})

export type MetricsData = z.infer<typeof metricsSchema>

export function metricsRules({ metrics }: MetricsData): Problem[] {
  return metrics.flatMap((metric, i) =>
    metric.format === 'currency' && !metric.currency
      ? [{ field: `metrics[${i}].currency`, message: 'is required when format is currency' }]
      : []
  )
}

export const metricsSample: MetricsData = {
  type: 'metrics',
  title: 'This week',
  metrics: [
    { label: 'Revenue', value: 48250, format: 'currency', currency: 'USD', change: { value: '12% vs last week', direction: 'up', meaning: 'good' } },
    { label: 'Open tickets', value: 18, change: { value: '7 fewer', direction: 'down', meaning: 'good' } },
    { label: 'Conversion', value: 3.4, format: 'percent', change: { value: 'No change', direction: 'flat', meaning: 'neutral' } },
    { label: 'Launch', value: 'On track' }
  ]
}
