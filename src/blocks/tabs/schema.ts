import * as z from 'zod'
import type { Problem } from '../../core/define.ts'
import { text } from '../../core/fields.ts'
import { blockList } from '../../core/slots.ts'

export const MIN_TABS = 2
export const MAX_TABS = 6

export const tabsSchema = z.strictObject({
  type: z.literal('tabs'),
  title: text(120).optional(),
  tabs: z
    .array(
      z.strictObject({
        label: text(40).describe('A word or two. No two tabs of one block may share a label.'),
        blocks: blockList().describe('The blocks shown when this tab is chosen.')
      })
    )
    .min(MIN_TABS)
    .max(MAX_TABS)
    .describe(`${MIN_TABS} to ${MAX_TABS} tabs. The first is shown to begin with, and one at a time after that.`)
})

export type TabsData = z.infer<typeof tabsSchema>

/** The twin is in board/blocks/tabs.py. */
export function tabsRules({ tabs }: TabsData): Problem[] {
  const seen = new Set<string>()
  return tabs.flatMap(({ label }, i) => {
    if (seen.has(label)) return [{ field: `tabs[${i}].label`, message: `repeats the label "${label}". Give each tab its own label.` }]
    seen.add(label)
    return []
  })
}

export const tabsSample: TabsData = {
  type: 'tabs',
  title: 'Plans',
  tabs: [
    { label: 'Starter', blocks: [{ type: 'metrics', metrics: [{ label: 'Price per month', value: 12, format: 'currency', currency: 'USD' }] }] },
    { label: 'Team', blocks: [{ type: 'metrics', metrics: [{ label: 'Price per month', value: 40, format: 'currency', currency: 'USD' }] }] }
  ]
}
