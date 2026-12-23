// Draws one block that takes an answer inside a pretend board, for the tests of actions, choice and form.
import { render } from '@testing-library/react'
import { vi } from 'vitest'
import { type Answer, AnswersContext, type BoardAnswers } from '../src/core/answer.tsx'
import { BlockFrame } from '../src/core/BlockFrame.tsx'
import { checkBoard } from '../src/core/board.ts'

/** `parts` replaces any member of what the board gives the block: a saved answer, a reason it cannot send, or `send`. */
export function drawAnswering(block: object, parts: Partial<BoardAnswers> & { answer?: Answer } = {}) {
  const send = vi.fn<BoardAnswers['send']>(async () => {})
  const { answer, ...rest } = parts
  const checked = checkBoard({ blocks: [block] })
  const value: BoardAnswers = { answers: answer ? { 'blocks[0]': answer } : {}, blocked: null, send, ...rest }
  const view = render(
    <AnswersContext.Provider value={value}>
      <BlockFrame block={checked.blocks[0]!} path="blocks[0]" />
    </AnswersContext.Provider>
  )
  return { problems: checked.problems, send: (rest.send as typeof send | undefined) ?? send, view }
}
