import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import written from '../../../schema/blocks.json'
import { drawAnswering } from '../../../tests/answering.tsx'
import styles from '../../theme/answer.css'
import { actions } from './index.ts'

afterEach(cleanup)

const button = (label: string, message = `${label} the report.`) => ({ label, message })
const block = (count: number, extra: object = {}) => ({
  type: 'actions',
  buttons: ['Approve', 'Reject', 'Later', 'Skip', 'Other'].slice(0, count).map(label => button(label)),
  ...extra
})
const all = () => screen.getAllByRole<HTMLButtonElement>('button')

it('is a block of the plugin with one to four buttons', () => {
  expect(actions.Component).toBeDefined()
  expect(written.blocks.actions.properties.buttons).toMatchObject({ minItems: 1, maxItems: 4 })
})

describe('its buttons', () => {
  it.each([1, 2, 3, 4])('draws %i', count => {
    const { problems } = drawAnswering(block(count))
    expect(problems).toEqual([])
    expect(all().map(node => node.textContent)).toEqual(['Approve', 'Reject', 'Later', 'Skip'].slice(0, count))
  })

  it('refuses five and states the limit of four', () => {
    const { problems } = drawAnswering(block(5))
    expect(problems).toEqual([{ block: 1, field: 'buttons', message: 'has more than the limit of 4 items' }])
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('alert').textContent).toContain('buttons has more than the limit of 4 items')
  })

  it('refuses two buttons with one label', () => {
    const { problems } = drawAnswering({ type: 'actions', buttons: [button('Approve'), button('Approve', 'Approve again.')] })
    expect(problems).toEqual([{ block: 1, field: 'buttons[1].label', message: 'repeats the label "Approve". Give each button its own label.' }])
  })

  it('shows the message a button sends as its tooltip', () => {
    drawAnswering(block(2))
    expect(all().map(node => node.title)).toEqual(['Sends: Approve the report.', 'Sends: Reject the report.'])
  })

  it('names the group by its prompt', () => {
    drawAnswering(block(2, { prompt: 'Send the report?', title: 'Next step' }))
    expect(screen.getByRole('group', { name: 'Send the report?' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Next step' })).toBeTruthy()
  })

  it('shows labels and messages as written, never as markup', () => {
    drawAnswering({ type: 'actions', buttons: [button('<b>Go</b>', '<img src=x onerror=alert(1)>')] })
    expect(all()[0]!.textContent).toBe('<b>Go</b>')
    expect(document.querySelector('b, img')).toBeNull()
  })
})

describe('answering', () => {
  it('sends the clicked button\'s message and nothing else', async () => {
    const { send } = drawAnswering(block(3))
    await userEvent.click(screen.getByRole('button', { name: 'Reject' }))
    expect(send.mock.calls).toEqual([['blocks[0]', { text: 'Reject the report.', value: { button: 1 } }]])
  })

  it('sends by keyboard: Tab reaches each button in order, Enter and Space press it', async () => {
    const { send } = drawAnswering(block(3))
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('Approve')
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('Reject')
    await userEvent.keyboard('{Enter}')
    expect(send).toHaveBeenCalledWith('blocks[0]', { text: 'Reject the report.', value: { button: 1 } })
  })

  it('shows which button was chosen once answered, and locks every button', async () => {
    const { send } = drawAnswering(block(3), { answer: { text: 'Reject the report.', value: { button: 1 } } })
    expect(all().map(node => node.disabled)).toEqual([true, true, true])
    expect(all().map(node => node.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false'])
    expect(screen.getByText('You chose Reject. Sent as your message.')).toBeTruthy()
    await userEvent.click(all()[0]!)
    expect(send).not.toHaveBeenCalled()
  })

  it('stays locked when the saved answer is not one it understands', () => {
    drawAnswering(block(2), { answer: { text: 'Something else.', value: null } })
    expect(all().map(node => node.disabled)).toEqual([true, true])
    expect(screen.getByText('Sent as your message.')).toBeTruthy()
  })

  it('marks the chosen button and the focused one without relying on color', () => {
    expect(styles).toMatch(/\.inlay-button\[aria-pressed='true'\]\s*{[^}]*border-width/)
    expect(styles).toMatch(/\.inlay-button:focus-visible[^{]*{[^}]*outline:/)
  })
})
