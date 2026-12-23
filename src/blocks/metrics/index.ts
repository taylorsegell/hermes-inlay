import { defineBlock } from '../../core/define.ts'
import { Metrics } from './Metrics.tsx'
import { metricsRules, metricsSample, metricsSchema } from './schema.ts'

export const metrics = defineBlock({
  type: 'metrics',
  description: 'One to six headline numbers, each with an optional change. Best for the answer at a glance.',
  schema: metricsSchema,
  rules: metricsRules,
  Component: Metrics,
  sample: metricsSample
})
