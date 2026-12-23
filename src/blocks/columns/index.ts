import { defineBlock } from '../../core/define.ts'
import { Columns } from './Columns.tsx'
import { columnsSample, columnsSchema } from './schema.ts'

export const columns = defineBlock({
  type: 'columns',
  description: 'Two to four equal columns of blocks, side by side. Best for things the reader compares; they stack in a narrow chat.',
  schema: columnsSchema,
  slots: ['columns[].blocks'],
  Component: Columns,
  sample: columnsSample
})
