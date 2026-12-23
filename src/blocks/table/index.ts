import { defineBlock } from '../../core/define.ts'
import { Table } from './Table.tsx'
import { tableRules, tableSample, tableSchema } from './schema.ts'

export const table = defineBlock({
  type: 'table',
  description: 'Rows and columns the reader can sort. Best for comparing or looking up several items.',
  schema: tableSchema,
  rules: tableRules,
  Component: Table,
  isEmpty: data => data.rows.length === 0,
  sample: tableSample
})
