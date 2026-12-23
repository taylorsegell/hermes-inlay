import * as sdk from '@hermes/plugin-sdk'
import type { PluginContext, PluginHost } from '@hermes/plugin-sdk'
import { createContext, useContext, useRef, useState } from 'react'

/** The blocks a reader answers. The twin is ANSWERED in board/store.py. */
export const ANSWERED = ['actions', 'choice', 'form'] as const

/** What a reader answered: the message that was sent in their name, and what the block needs to show it again. */
export interface Answer {
  text: string
  value: unknown
}

/** What a board gives the blocks inside it that take an answer. */
export interface BoardAnswers {
  /** Saved answers, by where the block sits in the board. */
  answers: Readonly<Record<string, Answer>>
  /** Why nothing can be sent right now, in words for the reader, or null. */
  blocked: null | string
  /** Saves the answer and sends it as the reader's message. Rejects with words for the reader when either fails. */
  send: (path: string, answer: Answer) => Promise<void>
}

/** Missing outside a chat, as on the settings page, where a block is only a preview. */
export const AnswersContext = createContext<BoardAnswers | null>(null)

/** Where the block being drawn sits in its board, such as blocks[1].tabs[0].blocks[2]. */
export const PathContext = createContext('')

/** The answers a loaded board came with. */
export function savedAnswers(board: unknown): Record<string, Answer> {
  const answers = typeof board === 'object' && board !== null ? (board as { answers?: unknown }).answers : undefined
  return typeof answers === 'object' && answers !== null ? (answers as Record<string, Answer>) : {}
}

/**
 * Sends text to one chat as the reader's own message. The composer route is the one Hermes intends: the
 * message is sent as if it was typed. It answers only for a chat that is on screen, so the gateway call the
 * app itself uses is tried second. An older Hermes may have neither, and then this throws.
 */
export async function sendMessage(sessionId: string, text: string): Promise<void> {
  // Read through the module, so a Hermes that does not export `host` still loads the plugin.
  const host = (sdk as { host?: PluginHost }).host
  try {
    if (host?.composer?.submit?.(sessionId, text)) return
  } catch {
    // The gateway route below is tried next.
  }
  if (typeof host?.request !== 'function') throw new Error('This version of Hermes cannot send a message from a board.')
  await host.request('prompt.submit', { session_id: sessionId, text })
}

/**
 * Saves the answer first, so a second window cannot send it too, then sends it, and takes the save back
 * when sending fails. Returns the answer the block now has: this one, or the one another window saved first.
 */
export async function saveAndSend(rest: PluginContext['rest'], boardId: string, sessionId: string, path: string, answer: Answer): Promise<Answer> {
  let token: string
  try {
    const saved = await rest<{ token: string }>(`/boards/${boardId}/answers`, { method: 'POST', body: { path, ...answer }, timeoutMs: 20_000 })
    token = saved.token
  } catch (error) {
    if (/^409:/.test(error instanceof Error ? error.message : String(error))) {
      const first = savedAnswers(await rest<unknown>(`/boards/${boardId}`, { timeoutMs: 20_000 }).catch(() => null))[path]
      if (first) return first
    }
    throw new Error('Hermes could not save your answer, so nothing was sent.')
  }
  try {
    await sendMessage(sessionId, answer.text)
  } catch {
    await rest(`/boards/${boardId}/answers/undo`, { method: 'POST', body: { path, token }, timeoutMs: 20_000 }).catch(() => {})
    throw new Error('Hermes could not send your answer. Nothing was sent.')
  }
  return answer
}

/** What a block that takes an answer needs: its saved answer, whether it may send, and the one way to send. */
export function useAnswer() {
  const board = useContext(AnswersContext)
  const path = useContext(PathContext)
  const [state, setState] = useState<{ error: string; sending: boolean }>({ error: '', sending: false })
  // Refs, because two clicks can arrive before the first one has drawn anything.
  const busy = useRef(false)
  const done = useRef(false)
  const last = useRef<Answer | null>(null)
  const answer = board?.answers[path]
  const blocked = board ? board.blocked : 'This is a preview, so it sends nothing.'

  /** Call only from a click or key press handler. Drawing or restoring a block must never send. */
  const send = (next: Answer) => {
    if (!board || blocked || answer || busy.current || done.current) return
    busy.current = true
    last.current = next
    setState({ error: '', sending: true })
    board.send(path, next).then(
      () => {
        done.current = true
        busy.current = false
        setState({ error: '', sending: false })
      },
      (error: unknown) => {
        busy.current = false
        setState({ error: error instanceof Error ? error.message : 'Your answer could not be sent.', sending: false })
      }
    )
  }

  return {
    answer,
    blocked,
    error: state.error,
    /** True when the controls must not take input: answered, sending, or not allowed to send. */
    locked: Boolean(answer || blocked || state.sending),
    retry: () => last.current && send(last.current),
    send,
    sending: state.sending
  }
}

/** The line under a block's controls: why it cannot send, that it is sending, what went wrong, or that it was sent. */
export function AnswerNote({ id, state, sent }: { id: string; state: ReturnType<typeof useAnswer>; sent?: string }) {
  const { answer, blocked, error, retry, sending } = state
  if (answer) {
    return (
      <div className="inlay-note" id={id}>
        {sent ?? 'Sent as your message.'}
      </div>
    )
  }
  if (error) {
    return (
      <div className="inlay-answer-error" id={id} role="alert">
        <span>{error}</span>
        <button className="inlay-button" onClick={retry} type="button">
          Try again
        </button>
      </div>
    )
  }
  return (
    <div className="inlay-note" id={id} role="status">
      {sending ? 'Sending…' : blocked}
    </div>
  )
}
