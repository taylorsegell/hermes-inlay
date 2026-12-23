import { describe, expect, it } from 'vitest'
import fixtures from '../fixtures/interactive/boards.json'
import { checkBoard } from '../src/core/board.ts'

// The Python check reads the same file in tests/python/test_interactive.py, so the two have to agree on every board.
describe('shared boards for the blocks a reader answers', () => {
  it.each(fixtures)('$name', ({ board, problems }) => {
    expect(checkBoard(board).problems.map(({ block, field }) => ({ block, field }))).toEqual(problems)
  })

  it('has a good and a bad example of each block', () => {
    const types = (wanted: boolean) =>
      new Set(fixtures.filter(({ problems }) => (problems.length === 0) === wanted).flatMap(({ board }) => JSON.stringify(board).match(/"type":"(actions|choice|form)"/g) ?? []))
    for (const type of ['actions', 'choice', 'form']) {
      expect(types(true), `a good ${type}`).toContain(`"type":"${type}"`)
      expect(types(false), `a bad ${type}`).toContain(`"type":"${type}"`)
    }
  })
})
