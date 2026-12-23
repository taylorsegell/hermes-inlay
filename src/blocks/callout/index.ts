import { defineBlock } from '../../core/define.ts'
import { Callout } from './Callout.tsx'
import { calloutSample, calloutSchema } from './schema.ts'

export const callout = defineBlock({
  type: 'callout',
  description: 'A short message that stands out, with a tone: info, good, warning or bad. Best for the one thing the reader must not miss.',
  schema: calloutSchema,
  ownTitle: true,
  Component: Callout,
  sample: calloutSample
})
