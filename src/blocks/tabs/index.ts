import { defineBlock } from '../../core/define.ts'
import { tabsRules, tabsSample, tabsSchema } from './schema.ts'
import { Tabs } from './Tabs.tsx'

export const tabs = defineBlock({
  type: 'tabs',
  description: 'Two to six labelled panels of blocks, shown one at a time. Best for alternatives the reader looks at one by one.',
  schema: tabsSchema,
  rules: tabsRules,
  slots: ['tabs[].blocks'],
  Component: Tabs,
  sample: tabsSample
})
