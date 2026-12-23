import type { PluginContext } from '@hermes/plugin-sdk'
import type { Answer } from './answer.tsx'

export const BOARD_ID = /^[0-9a-f]{24}$/
const KEPT = 50

/** Why a board could not be loaded, in words for the reader. */
export class LoadError extends Error {
  retry: boolean
  constructor(message: string, retry: boolean) {
    super(message)
    this.retry = retry
  }
}

/** Hermes reports a failed call as `404: {"detail":"…"}`; anything without a status never got an answer. */
function explain(error: unknown): LoadError {
  const text = error instanceof Error ? error.message : String(error)
  const status = Number(/^(\d{3}):/.exec(text)?.[1] ?? 0)
  if (status === 404 && text.includes('board not found')) {
    return new LoadError('This board was not found for the active agent. It may belong to another agent.', false)
  }
  if (status === 404) {
    return new LoadError('Hermes Inlay is not running for this agent. Switch it on in Capabilities, then restart the gateway.', true)
  }
  if (status) return new LoadError(`Hermes could not load this board (error ${status}).`, true)
  return new LoadError('Hermes is not answering, so this board could not be loaded.', true)
}

/** Loads boards, remembering recent ones so scrolling back through a chat does not fetch them again. */
export function createLoader(ctx: PluginContext) {
  const boards = new Map<string, unknown>()
  return {
    /** This plugin's backend, for saving an answer. */
    rest: ctx.rest,
    cached: (id: string) => boards.get(id),
    /** Keeps a new answer with the remembered board, so the block is still locked when it is drawn again. */
    answered(id: string, path: string, answer: Answer): void {
      const board = boards.get(id)
      if (typeof board !== 'object' || board === null) return
      const kept = board as { answers?: Record<string, Answer> }
      boards.set(id, { ...kept, answers: { ...kept.answers, [path]: answer } })
    },
    async load(id: string): Promise<unknown> {
      if (boards.has(id)) return boards.get(id)
      try {
        const board = await ctx.rest<unknown>(`/boards/${id}`, { timeoutMs: 20_000 })
        boards.set(id, board)
        if (boards.size > KEPT) boards.delete(boards.keys().next().value!)
        return board
      } catch (error) {
        throw explain(error)
      }
    }
  }
}
export type Loader = ReturnType<typeof createLoader>
