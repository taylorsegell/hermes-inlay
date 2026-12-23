import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import written from '../../../schema/blocks.json'
import { BlockFrame } from '../../core/BlockFrame.tsx'
import { checkBoard } from '../../core/board.ts'
import styles from './columns.css'
import { columns } from './index.ts'

afterEach(cleanup)

const one = (label: string) => ({ type: 'metrics', metrics: [{ label, value: 1 }] })
const column = (...labels: string[]) => ({ blocks: labels.map(one) })
const of = (count: number) => Array.from({ length: count }, (_, i) => column(`Column ${i + 1}`))
const board = (block: object) => checkBoard({ blocks: [{ type: 'columns', ...block }] })
const draw = (block: object) => render(<BlockFrame block={board(block).blocks[0]!} />)
const drawn = () => [...document.querySelectorAll('.inlay-columns-row > .inlay-column')]

it('is a container of the plugin with one list of children in each column', () => {
  expect(columns.slots).toEqual(['columns[].blocks'])
  expect(columns.Component).toBeDefined()
  expect(written.slots.columns).toEqual(['columns[].blocks'])
  expect(written.blocks.columns.properties.columns).toMatchObject({ minItems: 2, maxItems: 4 })
})

describe('two to four columns', () => {
  it.each([2, 3, 4])('accepts %i columns and draws them in the order given', count => {
    expect(board({ columns: of(count) }).problems).toEqual([])
    draw({ columns: of(count) })
    expect(drawn().map(node => node.textContent)).toEqual(Array.from({ length: count }, (_, i) => `Column ${i + 1}1`))
    expect(document.querySelector('.inlay-columns-row')!.getAttribute('data-count')).toBe(String(count))
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('keeps each column’s blocks in that column, top to bottom', () => {
    draw({ columns: [column('A1', 'A2'), column('B1')] })
    expect(drawn().map(node => [...node.querySelectorAll('.inlay-metric-label')].map(label => label.textContent))).toEqual([['A1', 'A2'], ['B1']])
  })

  it('shows an optional title above the columns', () => {
    draw({ title: 'North and south', columns: of(2) })
    expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('North and south')
  })
})

describe('too many or too few', () => {
  it('refuses five columns and states the limit of four', () => {
    expect(board({ columns: of(5) }).problems).toEqual([{ block: 1, field: 'columns', message: 'has more than the limit of 4 items' }])
  })

  it('refuses one column, none, and a missing list', () => {
    expect(board({ columns: of(1) }).problems).toEqual([{ block: 1, field: 'columns', message: 'needs at least 2 items' }])
    expect(board({ columns: [] }).problems).toEqual([{ block: 1, field: 'columns', message: 'needs at least 2 items' }])
    expect(board({}).problems).toEqual([{ block: 1, field: 'columns', message: 'is missing' }])
  })

  it('refuses a column with no blocks, and names it', () => {
    expect(board({ columns: [column('A'), { blocks: [] }] }).problems).toEqual([{ block: 1, field: 'columns[1].blocks', message: 'needs at least 1 items' }])
    expect(board({ columns: [column('A'), {}] }).problems).toEqual([{ block: 1, field: 'columns[1].blocks', message: 'is missing' }])
  })

  it('draws a problem in place of five columns', () => {
    draw({ columns: of(5) })
    expect(screen.getByRole('alert').textContent).toContain('columns has more than the limit of 4 items')
    expect(drawn()).toHaveLength(0)
  })
})

it('reports a bad block under the path to its column', () => {
  expect(board({ columns: [column('A'), { blocks: [one('B'), { type: 'metrics' }] }] }).problems).toEqual([
    { block: 1, field: 'columns[1].blocks[1].metrics', message: 'is missing' }
  ])
})

// Where the columns really land at 390px and 720px is measured in a browser, in tests/layout-browser.test.ts.
describe('stacking', () => {
  it('starts stacked, in one column of the block’s full width', () => {
    expect(styles).toMatch(/\.inlay-columns-row \{[^}]*display: grid;[^}]*grid-template-columns: minmax\(0, 1fr\);/)
  })

  it('measures the block itself and not the board, so columns inside tabs stack by their own width', () => {
    expect(styles).toMatch(/\.inlay-columns \{[^}]*container: inlay-columns \/ inline-size;/)
  })

  it.each([
    [2, 25],
    [3, 38],
    [4, 51]
  ])('sets %i columns side by side from %irem, which gives each about 12rem', (count, width) => {
    const rule = `@container inlay-columns (min-width: ${width}rem) {\n    .inlay-columns-row[data-count='${count}'] {\n      grid-template-columns: repeat(${count}, minmax(0, 1fr));`
    expect(styles).toContain(rule)
    // 12rem a column, and 1rem between two columns.
    expect(width).toBe(count * 12 + (count - 1))
  })
})
