import { useId } from 'react'
import { AnswerNote, useAnswer } from '../../core/answer.tsx'
import type { ActionsData } from './schema.ts'

/** A row of buttons. A click sends that button's message as the reader's own, and nothing else. */
export function Actions({ data }: { data: ActionsData }) {
  const state = useAnswer()
  const id = useId()
  const { answer, locked, send } = state
  const chosen = answer ? (answer.value as { button?: number } | null)?.button : undefined
  const label = chosen === undefined ? undefined : data.buttons[chosen]?.label
  return (
    <div className="inlay-actions inlay-answer">
      {data.prompt && (
        <div className="inlay-answer-question" id={`${id}-prompt`}>
          {data.prompt}
        </div>
      )}
      <div aria-describedby={`${id}-note`} aria-labelledby={data.prompt ? `${id}-prompt` : undefined} className="inlay-answer-row" role="group">
        {data.buttons.map((button, i) => (
          <button
            aria-pressed={answer ? i === chosen : undefined}
            className="inlay-button"
            disabled={locked}
            key={i}
            onClick={() => send({ text: button.message, value: { button: i } })}
            title={`Sends: ${button.message}`}
            type="button"
          >
            {button.label}
          </button>
        ))}
      </div>
      <AnswerNote id={`${id}-note`} sent={label ? `You chose ${label}. Sent as your message.` : undefined} state={state} />
    </div>
  )
}
