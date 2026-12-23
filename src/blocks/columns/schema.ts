import * as z from 'zod'
import { text } from '../../core/fields.ts'
import { blockList } from '../../core/slots.ts'

export const MIN_COLUMNS = 2
export const MAX_COLUMNS = 4

export const columnsSchema = z.strictObject({
  type: z.literal('columns'),
  title: text(120).optional(),
  columns: z
    .array(z.strictObject({ blocks: blockList().describe('The blocks in this column, top to bottom.') }))
    .min(MIN_COLUMNS)
    .max(MAX_COLUMNS)
    .describe(`${MIN_COLUMNS} to ${MAX_COLUMNS} columns of equal width, left to right. They stack in this order in a narrow chat.`)
})

export type ColumnsData = z.infer<typeof columnsSchema>

export const columnsSample: ColumnsData = {
  type: 'columns',
  title: 'North and south',
  columns: [
    { blocks: [{ type: 'metrics', title: 'North', metrics: [{ label: 'Revenue', value: 48250, format: 'currency', currency: 'USD' }] }] },
    { blocks: [{ type: 'metrics', title: 'South', metrics: [{ label: 'Revenue', value: 39900, format: 'currency', currency: 'USD' }] }] }
  ]
}
