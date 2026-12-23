import { defineBlock } from '../../core/define.ts'
import { Chart } from './Chart.tsx'
import { chartRules, chartSample, chartSchema } from './schema.ts'

export const chart = defineBlock({
  type: 'chart',
  description: 'A line or bar chart with 2 to 60 points and up to four series. Best for trends and comparisons.',
  schema: chartSchema,
  rules: chartRules,
  Component: Chart,
  isEmpty: data => data.series.every(series => series.values.every(value => value === null)),
  sample: chartSample
})
