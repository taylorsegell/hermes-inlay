import { describe, expect, it } from 'vitest'
import fixtures from '../fixtures/look/boards.json'
import { checkBoard } from '../src/core/board.ts'

// The same file is run against the Python check in tests/python/test_look.py.
describe('a theme, color or style from the agent is refused', () => {
  it.each(fixtures)('$name', ({ board, problems }) => {
    expect(checkBoard(board).problems.map(({ block, field }) => ({ block, field }))).toEqual(problems)
  })
})

it('names the field and says it does not belong', () => {
  const block = { type: 'metrics', metrics: [{ label: 'Revenue', value: 10 }] }
  expect(checkBoard({ theme: 'mono', blocks: [block] }).problems).toEqual([{ block: 0, field: 'theme', message: 'is not a field of a board' }])
  expect(checkBoard({ blocks: [{ ...block, color: 'red' }] }).problems).toEqual([
    { block: 1, field: 'color', message: 'is not a field of this block' }
  ])
})

it('still accepts a board that holds only a title and blocks', () => {
  expect(checkBoard({ title: 'Week', blocks: [{ type: 'metrics', metrics: [{ label: 'Revenue', value: 10 }] }] }).problems).toEqual([])
})
