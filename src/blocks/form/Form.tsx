import { type FormEvent, useId, useState } from 'react'
import { AnswerNote, useAnswer } from '../../core/answer.tsx'
import { fieldProblem, type FormData, formMessage, type FormValue, MAX_VALUE } from './schema.ts'

/** A few labelled fields and a send button. The form checks itself, so its messages can name the field. */
export function Form({ data }: { data: FormData }) {
  const state = useAnswer()
  const id = useId()
  const [values, setValues] = useState<FormValue[]>(() => data.fields.map(field => (field.type === 'checkbox' ? false : '')))
  const [problems, setProblems] = useState<string[]>([])
  const { answer, locked, send } = state
  const saved = answer ? (answer.value as { fields?: unknown } | null)?.fields : undefined
  const shown = Array.isArray(saved) ? (saved as FormValue[]) : values

  const set = (i: number, value: FormValue) => {
    setValues(before => before.map((old, n) => (n === i ? value : old)))
    setProblems(before => before.map((old, n) => (n === i ? '' : old)))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = data.fields.map((field, i) => fieldProblem(field, values[i]!))
    setProblems(found)
    const first = found.findIndex(Boolean)
    if (first >= 0) {
      event.currentTarget.querySelector<HTMLElement>(`#${CSS.escape(`${id}-field-${first}`)}`)?.focus()
      return
    }
    send({ text: formMessage(data, values), value: { fields: values } })
  }

  return (
    <form className="inlay-form inlay-answer" noValidate onSubmit={submit}>
      <fieldset aria-describedby={`${id}-note`} aria-label={data.title} className="inlay-answer-set" disabled={locked}>
        {data.fields.map((field, i) => {
          const field_id = `${id}-field-${i}`
          const problem = problems[i]
          const shared = {
            'aria-describedby': problem ? `${field_id}-problem` : undefined,
            'aria-invalid': problem ? true : undefined,
            'aria-required': field.required || undefined,
            id: field_id
          }
          const value = shown[i]
          return (
            <div className="inlay-field" data-type={field.type} key={i}>
              {field.type === 'checkbox' ? (
                <label className="inlay-option">
                  <input {...shared} checked={value === true} onChange={event => set(i, event.target.checked)} type="checkbox" />
                  <span>{field.label}</span>
                </label>
              ) : (
                <>
                  <label className="inlay-field-label" htmlFor={field_id}>
                    {field.label}
                    {!field.required && <span className="inlay-note"> (optional)</span>}
                  </label>
                  {field.type === 'select' ? (
                    <select {...shared} className="inlay-input" onChange={event => set(i, event.target.value)} value={String(value ?? '')}>
                      <option value="">Choose…</option>
                      {field.options?.map(option => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      {...shared}
                      autoComplete="off"
                      className="inlay-input"
                      inputMode={field.type === 'number' ? 'decimal' : undefined}
                      maxLength={MAX_VALUE}
                      onChange={event => set(i, event.target.value)}
                      type="text"
                      value={String(value ?? '')}
                    />
                  )}
                </>
              )}
              {problem && (
                <div className="inlay-field-problem" id={`${field_id}-problem`}>
                  {problem}
                </div>
              )}
            </div>
          )
        })}
      </fieldset>
      <div className="inlay-answer-row">
        <button className="inlay-button" data-kind="send" disabled={locked} type="submit">
          Send
        </button>
      </div>
      <AnswerNote id={`${id}-note`} state={state} />
    </form>
  )
}
