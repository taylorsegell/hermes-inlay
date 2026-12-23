import type { PluginContext, PluginContribution, TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import fixtures from '../fixtures/nested/boards.json'
import written from '../fixtures/nested/blocks.json'
import shipped from '../schema/blocks.json'
import { metrics } from '../src/blocks/metrics/index.ts'
import { checkBoard } from '../src/core/board.ts'
import { checkBlock } from '../src/core/define.ts'
import { BLOCKS } from '../src/core/registry.ts'
import { insideSlot, slotsOf } from '../src/core/slots.ts'
import plugin from '../src/plugin.tsx'
// Adds the test-only container. The metrics block is nested below without any change to its files.
import { box } from './nested/box.tsx'
import { stubContext } from './sdk-stub.tsx'

afterEach(() => {
  cleanup()
  document.head.replaceChildren()
})

const ID = 'b'.repeat(24)
const one = (label: string, value: number | string = 1) => ({ type: 'metrics', metrics: [{ label, value }] })
const inBox = (...children: unknown[]) => ({ type: 'box', children })

function start(board: unknown) {
  const contributions: PluginContribution[] = []
  const { ctx } = stubContext({
    registerMany: list => (contributions.push(...list), () => {}),
    rest: (async () => board) as PluginContext['rest']
  })
  plugin.register(ctx)
  const directive = contributions[0]!.data as { render: (props: TranscriptDirectiveProps) => ReactNode }
  return (attrs: Record<string, string> = { id: ID }) => <>{directive.render({ attrs, sessionId: null, source: '', streaming: false })}</>
}

describe('shared nested boards', () => {
  it.each(fixtures)('$name', ({ board, problems }) => {
    expect(checkBoard(board).problems.map(({ block, field }) => ({ block, field }))).toEqual(problems)
  })
})

it('adds a container beside the blocks of the plugin, which do not know about it', () => {
  expect(BLOCKS.map(block => block.type)).toEqual(['metrics', 'table', 'chart', 'text', 'callout', 'section', 'columns', 'tabs', 'actions', 'choice', 'form', 'box'])
  expect(BLOCKS.filter(block => block.slots).map(block => block.type)).toEqual(['section', 'columns', 'tabs', 'box'])
  expect(checkBlock(box, box.sample)).toMatchObject({ ok: true })
})

it('checks a nested block exactly as it is checked at the top level', () => {
  const [top] = checkBoard({ blocks: [metrics.sample] }).blocks
  const [outer] = checkBoard({ blocks: [inBox(metrics.sample)] }).blocks
  expect(outer?.slots?.children).toEqual([top])
})

it('states the limit and the count, and names the path of a block that is too deep', () => {
  const many = { blocks: [inBox(...Array.from({ length: 6 }, (_, i) => one(`A${i}`))), inBox(...Array.from({ length: 6 }, (_, i) => one(`B${i}`)))] }
  expect(checkBoard(many).problems).toEqual([
    { block: 0, field: 'blocks', message: 'holds 14 blocks counting those inside containers, the limit is 12' }
  ])
  expect(checkBoard({ blocks: [inBox(inBox(inBox(inBox(one('Deep')))))] }).problems).toEqual([
    { block: 1, field: 'children[0].children[0].children[0]', message: 'is nested more than 3 containers deep' }
  ])
})

it('finds the lists of children by the paths a definition declares', () => {
  const tabs = { tabs: [{ label: 'A', blocks: [1, 2] }, { label: 'B' }, { label: 'C', blocks: [3] }, 'not a tab'] }
  expect(slotsOf(['tabs[].blocks'], tabs)).toEqual([
    { name: 'tabs[0].blocks', blocks: [1, 2] },
    { name: 'tabs[2].blocks', blocks: [3] }
  ])
  expect(slotsOf(['left', 'right'], { left: [1], right: 'x' })).toEqual([{ name: 'left', blocks: [1] }])
  expect(insideSlot(['tabs[].blocks'], ['tabs', 0, 'blocks', 1, 'title'])).toBe(true)
  expect(insideSlot(['tabs[].blocks'], ['tabs', 0, 'blocks'])).toBe(false)
  expect(insideSlot(['tabs[].blocks'], ['tabs', 0, 'label'])).toBe(false)
})

it('writes one shared reference for the children, and leaves the plugin without the test container', () => {
  expect(written.blocks.box.properties.children.items).toEqual({ $ref: '#/$defs/block' })
  expect(written.parameters.properties.blocks.items).toEqual({ $ref: '#/$defs/block' })
  expect(written.parameters.$defs.block.anyOf.map(block => block.properties.type.enum[0])).toEqual(['metrics', 'table', 'chart', 'text', 'callout', 'section', 'columns', 'tabs', 'actions', 'choice', 'form', 'box'])
  expect(written.slots).toEqual({ section: ['children'], columns: ['columns[].blocks'], tabs: ['tabs[].blocks'], box: ['children'] })
  expect(Object.keys(shipped.blocks)).toEqual(['metrics', 'table', 'chart', 'text', 'callout', 'section', 'columns', 'tabs', 'actions', 'choice', 'form'])
  expect(shipped.slots).toEqual({ section: ['children'], columns: ['columns[].blocks'], tabs: ['tabs[].blocks'] })
})

it('draws a nested board, with each heading one level lower', async () => {
  const board = { title: 'Week', blocks: [{ type: 'box', title: 'Sales', children: [{ ...one('Inside'), title: 'Numbers' }, inBox(one('Deeper'))] }, one('Outside')] }
  render(start(board)())
  expect(await screen.findByText('Inside')).toBeTruthy()
  expect(screen.getByText('Deeper')).toBeTruthy()
  expect(screen.getByText('Outside')).toBeTruthy()
  expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('Sales')
  expect(screen.getByRole('heading', { level: 5 }).textContent).toBe('Numbers')
  expect(screen.queryByRole('alert')).toBeNull()
  // The children sit inside their container, and the top-level block does not.
  const slot = document.querySelector('.inlay-slot')!
  expect(slot.textContent).toContain('Inside')
  expect(slot.textContent).not.toContain('Outside')
})

it('contains a child that throws, beside good siblings', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const before = metrics.Component
  const Drawing = before!
  metrics.Component = props => {
    if (props.data.metrics[0]?.label === 'Broken') throw new Error('broken')
    return <Drawing {...props} />
  }
  try {
    render(start({ blocks: [{ type: 'box', title: 'Group', children: [one('Before'), one('Broken'), one('After')] }, one('Outside')] })())
    expect((await screen.findByRole('alert')).textContent).toContain('metrics could not be drawn')
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    for (const label of ['Before', 'After', 'Outside', 'Group']) expect(screen.getByText(label)).toBeTruthy()
    expect(screen.queryByText('Broken')).toBeNull()
  } finally {
    metrics.Component = before
    error.mockRestore()
  }
})

it('shows an invalid child in place and names its field, while its container and siblings draw', async () => {
  const bad = { type: 'metrics', title: 'Bad' }
  render(start({ blocks: [inBox(one('Before'), inBox(bad, one('Cousin')), one('After'))] })())
  expect((await screen.findByRole('alert')).textContent).toContain('metrics is missing')
  for (const label of ['Before', 'Cousin', 'After']) expect(screen.getByText(label)).toBeTruthy()
})

it('shows a container that is too deep as one error, in place', async () => {
  render(start({ blocks: [inBox(one('Level one'), inBox(inBox(inBox(one('Too deep')))))] })())
  expect((await screen.findByRole('alert')).textContent).toContain('is nested more than 3 containers deep')
  expect(screen.getByText('Level one')).toBeTruthy()
  expect(screen.queryByText('Too deep')).toBeNull()
})

it('stands one plain shape in for a loading container, whatever it holds', () => {
  const tag = start(new Promise(() => {}))
  render(tag({ id: ID, blocks: 'metrics,box,table' }))
  expect(screen.getByRole('status').getAttribute('aria-busy')).toBe('true')
  const shapes = [...document.querySelectorAll('[data-shape]')]
  expect(shapes.map(node => node.getAttribute('data-shape'))).toEqual(['metrics', 'container', 'table'])
  expect(shapes[1]!.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(1)
  expect(document.querySelector('.inlay-slot')).toBeNull()
})
