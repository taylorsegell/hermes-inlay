import { BLOCKS } from '../core/registry.ts'

/**
 * The board on the settings page: a few numbers that show the number format, then the sample of every
 * block that has a drawing. It is invented data and is never saved or sent anywhere.
 */
export function sampleBoard(): { title: string; blocks: unknown[] } {
  return {
    title: 'Sample board',
    blocks: [
      {
        type: 'metrics',
        metrics: [
          { label: 'Orders', value: 1234.5 },
          { label: 'Revenue', value: 48250.75, format: 'currency', currency: 'USD', change: { value: '12% vs last week', direction: 'up', meaning: 'good' } },
          { label: 'Refunds', value: 3.25, format: 'percent', change: { value: '0.4 points', direction: 'up', meaning: 'bad' } }
        ]
      },
      ...BLOCKS.filter(block => block.Component).map(block => block.sample)
    ]
  }
}
