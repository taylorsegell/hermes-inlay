import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import fixtures from '../fixtures/boards.json'
import { checkBoard } from '../src/core/board.ts'
import { checkBlock } from '../src/core/define.ts'
import { BLOCKS } from '../src/core/registry.ts'

describe('shared example boards', () => {
  it.each(fixtures)('$name', ({ board, problems }) => {
    expect(checkBoard(board).problems.map(({ block, field }) => ({ block, field }))).toEqual(problems)
  })
})

it.each(BLOCKS.map(block => [block.type, block] as const))('%s: the sample is valid', (_, block) => {
  expect(checkBlock(block, block.sample)).toMatchObject({ ok: true })
})

it('names the limit that was broken', () => {
  const metrics = Array.from({ length: 7 }, (_, i) => ({ label: `M${i}`, value: i }))
  expect(checkBoard({ blocks: [{ type: 'metrics', metrics }] }).problems[0]?.message).toBe('has more than the limit of 6 items')
})

it('keeps the good blocks when one is bad', () => {
  const [metrics, table] = BLOCKS.map(block => block.sample)
  const { blocks } = checkBoard({ blocks: [metrics, { type: 'chart' }, table] })
  expect(blocks.map(block => Boolean(block.problems))).toEqual([false, true, false])
})

it('schema/blocks.json is up to date', () => {
  execFileSync('node', ['scripts/write-schema.mjs', '--check'])
})
