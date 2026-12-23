import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import written from '../../../schema/blocks.json'
import { BlockFrame } from '../../core/BlockFrame.tsx'
import { checkBoard } from '../../core/board.ts'
import { section } from './index.ts'

afterEach(cleanup)

const one = (label: string) => ({ type: 'metrics', metrics: [{ label, value: 1 }] })
const board = (block: object) => checkBoard({ blocks: [{ type: 'section', ...block }] })
const draw = (block: object) => render(<BlockFrame block={board(block).blocks[0]!} />)
const NORTH = { title: 'North region', description: 'Week ending 14 December', children: [one('Revenue'), one('New accounts')] }

it('is a container of the plugin with one list of children', () => {
  expect(section.slots).toEqual(['children'])
  expect(section.Component).toBeDefined()
  expect(written.slots.section).toEqual(['children'])
})

describe('a titled group', () => {
  it('is announced as a group named by its title', () => {
    draw(NORTH)
    const group = screen.getByRole('group', { name: 'North region' })
    expect(within(group).getByText('Revenue')).toBeTruthy()
    expect(within(group).getByText('New accounts')).toBeTruthy()
  })

  it('shows the title and the description above the two blocks', () => {
    draw(NORTH)
    const group = screen.getByRole('group')
    const order = ['North region', 'Week ending 14 December', 'Revenue', 'New accounts'].map(text => within(group).getByText(text))
    for (let i = 1; i < order.length; i++) {
      expect(order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
    expect(group.querySelectorAll('.inlay-slot > .inlay-block')).toHaveLength(2)
  })

  it('draws its title once, as a heading', () => {
    expect(section.ownTitle).toBe(true)
    draw(NORTH)
    expect(screen.getAllByText('North region')).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('North region')
    expect(document.querySelector('.inlay-title')).toBeNull()
  })

  it('leaves no gap when there is no description', () => {
    draw({ title: 'North region', children: [one('Revenue')] })
    expect(document.querySelector('.inlay-section .inlay-note')).toBeNull()
  })

  it('lowers the heading of a section inside a section, and names each group by its own title', () => {
    draw({ title: 'Outer', children: [{ type: 'section', title: 'Inner', children: [{ ...one('Deep'), title: 'Numbers' }] }] })
    expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('Outer')
    expect(screen.getByRole('heading', { level: 5 }).textContent).toBe('Inner')
    expect(screen.getByRole('heading', { level: 6 }).textContent).toBe('Numbers')
    expect(within(screen.getByRole('group', { name: 'Inner' })).getByText('Deep')).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Outer' }).contains(screen.getByRole('group', { name: 'Inner' }))).toBe(true)
  })

  it('shows markup in the title and description as written', () => {
    draw({ title: '<b>North</b>', description: '**this week**', children: [one('Revenue')] })
    expect(screen.getByRole('group', { name: '<b>North</b>' })).toBeTruthy()
    expect(screen.getByText('**this week**')).toBeTruthy()
    expect(document.querySelector('b, strong')).toBeNull()
  })
})

describe('an empty section', () => {
  it('is refused, and told that a section needs at least one block', () => {
    expect(board({ title: 'North region', children: [] }).problems).toEqual([
      { block: 1, field: 'children', message: 'is empty. A section needs at least one block.' }
    ])
  })

  it('is refused when the list is left out or is not a list', () => {
    expect(board({ title: 'North region' }).problems).toEqual([{ block: 1, field: 'children', message: 'is missing' }])
    expect(board({ title: 'North region', children: 'Revenue' }).problems).toEqual([{ block: 1, field: 'children', message: 'must be a array' }])
  })

  it('draws a problem in its place and no group', () => {
    draw({ title: 'North region', children: [] })
    expect(screen.getByRole('alert').textContent).toContain('A section needs at least one block.')
    expect(screen.queryByRole('group')).toBeNull()
  })
})

it('needs a title, and limits the title and the description', () => {
  expect(board({ children: [one('A')] }).problems).toEqual([{ block: 1, field: 'title', message: 'is missing' }])
  expect(board({ title: ' ', children: [one('A')] }).problems).toEqual([{ block: 1, field: 'title', message: 'must not be blank' }])
  expect(board({ title: 't'.repeat(121), children: [one('A')] }).problems.map(problem => problem.field)).toEqual(['title'])
  expect(board({ title: 'T', description: 'd'.repeat(200), children: [one('A')] }).problems).toEqual([])
  expect(board({ title: 'T', description: 'd'.repeat(201), children: [one('A')] }).problems.map(problem => problem.field)).toEqual(['description'])
})

it('reports a bad child under its own path, and still draws the section around it', () => {
  const { problems } = board({ title: 'North region', children: [one('Good'), { type: 'metrics' }] })
  expect(problems).toEqual([{ block: 1, field: 'children[1].metrics', message: 'is missing' }])
  draw({ title: 'North region', children: [one('Good'), { type: 'metrics' }] })
  expect(within(screen.getByRole('group', { name: 'North region' })).getByText('Good')).toBeTruthy()
  expect(screen.getAllByRole('alert')).toHaveLength(1)
})
