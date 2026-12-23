import type { TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import { useEffect, useMemo, useState } from 'react'
import type { ChoiceStore } from '../theme/choices.ts'
import { LookRoot } from '../theme/LookRoot.tsx'
import { type Answer, AnswersContext, type BoardAnswers, saveAndSend, savedAnswers } from './answer.tsx'
import { BlockFrame } from './BlockFrame.tsx'
import { checkBoard } from './board.ts'
import { BOARD_ID, type Loader, LoadError } from './load.ts'
import { Loading, Problem } from './states.tsx'

type State = { board: unknown } | { error: LoadError } | null

/** A checked board's title and blocks. The settings page draws its sample board with this too. */
export function Loaded({ board }: { board: unknown }) {
  const { title, blocks } = useMemo(() => checkBoard(board), [board])
  if (!blocks.length) {
    return (
      <div className="inlay-block">
        <Problem title="This board could not be drawn">Its saved data is damaged.</Problem>
      </div>
    )
  }
  return (
    <>
      {title && (
        <div aria-level={3} className="inlay-heading" role="heading">
          {title}
        </div>
      )}
      {blocks.map((block, i) => (
        <BlockFrame block={block} key={i} path={`blocks[${i}]`} />
      ))}
    </>
  )
}

/** The board for one tag in a reply. */
export function Board({
  attrs,
  choices,
  loader,
  sessionId = null,
  streaming
}: Pick<TranscriptDirectiveProps, 'attrs' | 'streaming'> & { choices: ChoiceStore; loader: Loader; sessionId?: null | string }) {
  const id = attrs.id ?? ''
  const valid = BOARD_ID.test(id)
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<State>(() => {
    const board = loader.cached(id)
    return board === undefined ? null : { board }
  })

  useEffect(() => {
    if (!valid) return
    let current = true
    loader.load(id).then(
      board => current && setState({ board }),
      (error: LoadError) => current && setState({ error })
    )
    return () => {
      current = false
    }
  }, [attempt, id, loader, valid])

  // Answers sent from this drawing of the board, on top of the ones that were saved when it loaded.
  const [sent, setSent] = useState<Record<string, Answer>>({})
  const board = state && 'board' in state ? state.board : undefined
  const answers = useMemo<BoardAnswers>(() => {
    let blocked: null | string = null
    if (streaming) blocked = 'The agent is still working. You can answer when its reply is finished.'
    else if (!sessionId) blocked = 'This board is not in an open chat, so it cannot send an answer.'
    return {
      answers: { ...savedAnswers(board), ...sent },
      blocked,
      async send(path, answer) {
        if (!sessionId) return
        const kept = await saveAndSend(loader.rest, id, sessionId, path, answer)
        loader.answered(id, path, kept)
        setSent(before => ({ ...before, [path]: kept }))
      }
    }
  }, [board, id, loader, sent, sessionId, streaming])

  const retry = () => {
    setState(null)
    setAttempt(n => n + 1)
  }

  let contents
  if (!valid && !streaming) contents = <Problem title="This board was not found">Its tag is incomplete.</Problem>
  else if (state && 'error' in state) {
    contents = (
      <Problem onRetry={state.error.retry ? retry : undefined} title="This board could not be loaded">
        {state.error.message}
      </Problem>
    )
  }
  return (
    <LookRoot choices={choices} data-inlay-board={id}>
      {contents ? <div className="inlay-block">{contents}</div> : state && 'board' in state ? <AnswersContext.Provider value={answers}><Loaded board={state.board} /></AnswersContext.Provider> : <Loading shapes={attrs.blocks} />}
    </LookRoot>
  )
}
