import { describe, expect, it } from 'vitest'
import fixtures from '../fixtures/layout/boards.json'
import nested from '../fixtures/layout/nested.json'
import { checkBoard } from '../src/core/board.ts'

// The Python check reads the same file in tests/python/test_layout.py, so the two have to agree on every board.
describe('shared boards for the text and layout blocks', () => {
  it.each(fixtures)('$name', ({ board, problems }) => {
    expect(checkBoard(board).problems.map(({ block, field }) => ({ block, field }))).toEqual(problems)
  })
})

// Each of the five blocks inside each container, good and bad. Python reads the same file too.
describe('shared nested boards for the text and layout blocks', () => {
  it.each(nested)('$name', ({ board, problems }) => {
    expect(checkBoard(board).problems.map(({ block, field }) => ({ block, field }))).toEqual(problems)
  })

  it('has a good and a bad example of every block inside a container', () => {
    const inside = (wanted: boolean) =>
      new Set(
        nested
          .filter(({ problems }) => (problems.length === 0) === wanted)
          .flatMap(({ board }) => JSON.stringify(board.blocks.map(block => Object.values(block))).match(/"type":"(\w+)"/g) ?? [])
      )
    for (const type of ['text', 'callout', 'section', 'columns', 'tabs']) {
      expect(inside(true), `a good nested ${type}`).toContain(`"type":"${type}"`)
      expect(inside(false), `a bad nested ${type}`).toContain(`"type":"${type}"`)
    }
  })
})
