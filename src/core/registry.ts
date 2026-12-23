import { actions } from '../blocks/actions/index.ts'
import { callout } from '../blocks/callout/index.ts'
import { chart } from '../blocks/chart/index.ts'
import { choice } from '../blocks/choice/index.ts'
import { columns } from '../blocks/columns/index.ts'
import { form } from '../blocks/form/index.ts'
import { metrics } from '../blocks/metrics/index.ts'
import { section } from '../blocks/section/index.ts'
import { table } from '../blocks/table/index.ts'
import { tabs } from '../blocks/tabs/index.ts'
import { text } from '../blocks/text/index.ts'
import type { BlockDefinition } from './define.ts'
import { registered } from './slots.ts'

export { MAX_BLOCKS, MAX_DEPTH } from './slots.ts'

registered.push(...([metrics, table, chart] as unknown as BlockDefinition[]))
registered.push(...([text, callout] as unknown as BlockDefinition[]))
registered.push(...([section, columns, tabs] as unknown as BlockDefinition[]))
registered.push(...([actions, choice, form] as unknown as BlockDefinition[]))

/** Every block. To add one: make its folder, then add it above and in board/blocks/__init__.py. */
export const BLOCKS: readonly BlockDefinition[] = registered

export const blockFor = (type: unknown) => BLOCKS.find(block => block.type === type)

/** Adds a block that is not part of the plugin. Only tests call this, before any board is checked. */
export function addBlock<Data>(definition: BlockDefinition<Data>): void {
  registered.push(definition as unknown as BlockDefinition)
}
