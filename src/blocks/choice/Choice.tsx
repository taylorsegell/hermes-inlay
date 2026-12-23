import { type FormEvent, useId, useState } from 'react'
import { AnswerNote, useAnswer } from '../../core/answer.tsx'
import { type ChoiceData, choiceMessage } from './schema.ts'

/** A question with options and a send button. Picking an option sends nothing; only Send does. */
export function Choice({ data }: { data: ChoiceData }) {
  const state = useAnswer()
  const id = useId()
  const [picked, setPicked] = useState<number[]>([])
  const { answer, locked, send } = state
  const saved = answer ? (answer.value as { options?: unknown } | null)?.options : undefined
  const shown = Array.isArray(saved) ? (saved as number[]) : picked

  const pick = (i: number) =>
    setPicked(before => (data.multiple ? (before.includes(i) ? before.filter(n => n !== i) : [...before, i].sort((a, b) => a - b)) : [i]))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (picked.length) send({ text: choiceMessage(data, picked), value: { options: picked } })
  }

  return (
    <form className="inlay-choice inlay-answer" onSubmit={submit}>
      <fieldset aria-describedby={`${id}-note`} className="inlay-answer-set" disabled={locked}>
        <legend className="inlay-answer-question">{data.question}</legend>
        {data.options.map((option, i) => (
          <label className="inlay-option" key={i}>
            <input checked={shown.includes(i)} name={id} onChange={() => pick(i)} type={data.multiple ? 'checkbox' : 'radio'} />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
      <div className="inlay-answer-row">
        <button className="inlay-button" data-kind="send" disabled={locked || !picked.length} type="submit">
          Send
        </button>
      </div>
      <AnswerNote id={`${id}-note`} state={state} />
    </form>
  )
}
