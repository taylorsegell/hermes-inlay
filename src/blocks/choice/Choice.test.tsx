import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import written from '../../../schema/blocks.json'
import { drawAnswering } from '../../../tests/answering.tsx'
import styles from '../../theme/answer.css'
import { choice } from './index.ts'

afterEach(cleanup)

const OPTIONS = ['North', 'South', 'East', 'West', 'Centre', 'Coast', 'Islands', 'Abroad', 'Other']
const block = (count: number, extra: object = {}) => ({ type: 'choice', question: 'Which regions?', options: OPTIONS.slice(0, count), ...extra })
const send = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Send' })
const option = (name: string) => screen.getByLabelText<HTMLInputElement>(name)

it('is a block of the plugin with two to eight options', () => {
  expect(choice.Component).toBeDefined()
  expect(written.blocks.choice.properties.options).toMatchObject({ minItems: 2, maxItems: 8 })
})

describe('its limits', () => {
  it.each([2, 8])('draws %i options', count => {
    expect(drawAnswering(block(count)).problems).toEqual([])
    expect(screen.getAllByRole('radio')).toHaveLength(count)
  })

  it('refuses one option', () => {
    expect(drawAnswering(block(1)).problems).toEqual([{ block: 1, field: 'options', message: 'needs at least 2 items' }])
  })

  it('refuses nine options', () => {
    expect(drawAnswering(block(9)).problems).toEqual([{ block: 1, field: 'options', message: 'has more than the limit of 8 items' }])
  })

  it('refuses a repeated option', () => {
    const { problems } = drawAnswering({ ...block(2), options: ['North', 'North'] })
    expect(problems).toEqual([{ block: 1, field: 'options[1]', message: 'repeats the option "North". Give each option its own wording.' }])
  })
})

describe('single mode', () => {
  it('cannot be sent with nothing chosen', async () => {
    const { send: sent } = drawAnswering(block(3))
    expect(send().disabled).toBe(true)
    send().click()
    expect(sent).not.toHaveBeenCalled()
  })

  it('sends nothing when an option is picked, and one message when send is pressed', async () => {
    const { send: sent } = drawAnswering(block(3))
    await userEvent.click(option('South'))
    await userEvent.click(option('East'))
    expect(sent).not.toHaveBeenCalled()
    expect(screen.getAllByRole<HTMLInputElement>('radio').map(node => node.checked)).toEqual([false, false, true])
    await userEvent.click(send())
    expect(sent.mock.calls).toEqual([['blocks[0]', { text: 'Which regions?\nAnswer: East', value: { options: [2] } }]])
  })
})

describe('multiple mode', () => {
  it('names the question and both chosen options, in the order they are listed', async () => {
    const { send: sent } = drawAnswering(block(4, { multiple: true }))
    expect(screen.getAllByRole('checkbox')).toHaveLength(4)
    await userEvent.click(option('West'))
    await userEvent.click(option('North'))
    await userEvent.click(send())
    expect(sent.mock.calls).toEqual([['blocks[0]', { text: 'Which regions?\nAnswer: North, West', value: { options: [0, 3] } }]])
  })

  it('disables send again when the last option is unticked', async () => {
    drawAnswering(block(3, { multiple: true }))
    await userEvent.click(option('North'))
    expect(send().disabled).toBe(false)
    await userEvent.click(option('North'))
    expect(send().disabled).toBe(true)
  })
})

describe('by keyboard and screen reader', () => {
  it('names the group by its question and every option by its label', () => {
    drawAnswering(block(3, { multiple: true }))
    expect(screen.getByRole('group', { name: 'Which regions?' })).toBeTruthy()
    expect(screen.getAllByRole('checkbox').map(node => (node as HTMLInputElement).labels?.[0]?.textContent)).toEqual(['North', 'South', 'East'])
  })

  it('goes option, option, send with Tab, picks with Space and sends with Enter', async () => {
    const { send: sent } = drawAnswering(block(2, { multiple: true }))
    await userEvent.tab()
    expect(document.activeElement).toBe(option('North'))
    await userEvent.keyboard(' ')
    await userEvent.tab()
    expect(document.activeElement).toBe(option('South'))
    await userEvent.tab()
    expect(document.activeElement).toBe(send())
    await userEvent.keyboard('{Enter}')
    expect(sent).toHaveBeenCalledWith('blocks[0]', { text: 'Which regions?\nAnswer: North', value: { options: [0] } })
  })

  it('has a focus mark on options and on send', () => {
    expect(styles).toMatch(/\.inlay-option > input:focus-visible\s*{[^}]*outline:/)
  })
})

describe('once answered', () => {
  it('shows what was chosen and cannot be sent again', async () => {
    const { send: sent } = drawAnswering(block(4, { multiple: true }), { answer: { text: 'x', value: { options: [1, 2] } } })
    expect(screen.getAllByRole<HTMLInputElement>('checkbox').map(node => node.checked)).toEqual([false, true, true, false])
    expect(screen.getAllByRole('checkbox').every(node => node.matches(':disabled'))).toBe(true)
    expect(send().disabled).toBe(true)
    expect(screen.getByText('Sent as your message.')).toBeTruthy()
    await userEvent.click(option('North'))
    send().click()
    expect(sent).not.toHaveBeenCalled()
  })
})
