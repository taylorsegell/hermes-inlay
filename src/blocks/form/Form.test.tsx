import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import written from '../../../schema/blocks.json'
import { drawAnswering } from '../../../tests/answering.tsx'
import styles from '../../theme/answer.css'
import { form } from './index.ts'
import { formMessage } from './schema.ts'

afterEach(cleanup)

const FIELDS = [
  { label: 'Region', type: 'select', options: ['West', 'East'], required: true },
  { label: 'Budget', type: 'number' },
  { label: 'Note', type: 'text' },
  { label: 'Include last year', type: 'checkbox' }
]
const block = (fields: object[] = FIELDS, extra: object = {}) => ({ type: 'form', title: 'Report settings', fields, ...extra })
const send = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Send' })
const field = <T extends HTMLElement = HTMLInputElement>(name: RegExp | string) => screen.getByLabelText<T>(name)

it('is a block of the plugin with one to eight fields of four types', () => {
  expect(form.Component).toBeDefined()
  expect(written.blocks.form.properties.fields).toMatchObject({ minItems: 1, maxItems: 8 })
  expect(written.blocks.form.properties.fields.items.properties.type.enum).toEqual(['text', 'number', 'select', 'checkbox'])
})

describe('its fields', () => {
  it('draws the four types, each with its label', () => {
    expect(drawAnswering(block()).problems).toEqual([])
    expect(field<HTMLSelectElement>('Region').tagName).toBe('SELECT')
    expect([...field<HTMLSelectElement>('Region').options].map(option => option.textContent)).toEqual(['Choose…', 'West', 'East'])
    expect(field(/Budget/).inputMode).toBe('decimal')
    expect(field(/Note/).type).toBe('text')
    expect(field('Include last year').type).toBe('checkbox')
    expect(screen.getByRole('group', { name: 'Report settings' })).toBeTruthy()
  })

  it.each(['password', 'file', 'email'])('refuses a %s field and lists the four types', type => {
    const { problems } = drawAnswering(block([{ label: 'Secret', type }]))
    expect(problems).toEqual([{ block: 1, field: 'fields[0].type', message: 'must be one of: text, number, select, checkbox' }])
    expect(document.querySelector('input')).toBeNull()
  })

  it('never draws a password or file input', () => {
    drawAnswering(block())
    expect([...document.querySelectorAll('input')].map(input => input.type).sort()).toEqual(['checkbox', 'text', 'text'])
  })

  it('refuses nine fields, a select without options and options on another type', () => {
    const nine = Array.from({ length: 9 }, (_, i) => ({ label: `Field ${i}`, type: 'text' }))
    expect(drawAnswering(block(nine)).problems).toEqual([{ block: 1, field: 'fields', message: 'has more than the limit of 8 items' }])
    cleanup()
    expect(drawAnswering(block([{ label: 'Region', type: 'select' }])).problems[0]).toMatchObject({ field: 'fields[0].options' })
    cleanup()
    expect(drawAnswering(block([{ label: 'Region', type: 'text', options: ['A', 'B'] }])).problems[0]).toMatchObject({ field: 'fields[0].options' })
  })

  it('limits how much can be typed into a field', () => {
    drawAnswering(block())
    expect(field(/Note/).maxLength).toBe(200)
  })
})

describe('sending', () => {
  it('lists the labels and values under the title', async () => {
    const { send: sent } = drawAnswering(block())
    await userEvent.selectOptions(field('Region'), 'West')
    await userEvent.type(field(/Budget/), '5000')
    await userEvent.type(field(/Note/), 'Ship on Friday')
    await userEvent.click(field('Include last year'))
    expect(sent).not.toHaveBeenCalled()
    await userEvent.click(send())
    expect(sent.mock.calls).toEqual([
      ['blocks[0]', { text: 'Report settings\nRegion: West\nBudget: 5000\nNote: Ship on Friday\nInclude last year: yes', value: { fields: ['West', '5000', 'Ship on Friday', true] } }]
    ])
  })

  it('says which optional fields were left blank', () => {
    expect(formMessage(form.sample, ['North', '', '  ', false])).toBe(
      'Report settings\nRegion: North\nBudget: (left blank)\nNote for the team: (left blank)\nInclude last year: no'
    )
  })

  it('sends nothing with a required field empty, and says which', async () => {
    const { send: sent } = drawAnswering(block())
    await userEvent.type(field(/Budget/), '5000')
    await userEvent.click(send())
    expect(sent).not.toHaveBeenCalled()
    const region = field<HTMLSelectElement>('Region')
    expect(region.getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById(region.getAttribute('aria-describedby')!)?.textContent).toBe('Region is required.')
    // Focus moves to the field at fault, and what was typed elsewhere is kept.
    expect(document.activeElement).toBe(region)
    expect(field(/Budget/).value).toBe('5000')
    await userEvent.selectOptions(region, 'East')
    expect(region.getAttribute('aria-invalid')).toBeNull()
    await userEvent.click(send())
    expect(sent).toHaveBeenCalledTimes(1)
  })

  it('refuses a number field that does not hold a number', async () => {
    const { send: sent } = drawAnswering(block())
    await userEvent.selectOptions(field('Region'), 'West')
    await userEvent.type(field(/Budget/), 'about five')
    await userEvent.click(send())
    expect(sent).not.toHaveBeenCalled()
    expect(screen.getByText('Budget must be a number.')).toBeTruthy()
    await userEvent.clear(field(/Budget/))
    await userEvent.type(field(/Budget/), '-12.5')
    await userEvent.click(send())
    expect(sent.mock.calls[0]![1].text).toContain('Budget: -12.5')
  })

  it('needs a required checkbox ticked', async () => {
    const { send: sent } = drawAnswering(block([{ label: 'I have read the plan', type: 'checkbox', required: true }]))
    await userEvent.click(send())
    expect(sent).not.toHaveBeenCalled()
    expect(screen.getByText('I have read the plan must be ticked.')).toBeTruthy()
    await userEvent.click(field('I have read the plan'))
    await userEvent.click(send())
    expect(sent.mock.calls[0]![1].text).toBe('Report settings\nI have read the plan: yes')
  })
})

describe('by keyboard and screen reader', () => {
  it('reaches every field in order with Tab and sends with Enter on send', async () => {
    const { send: sent } = drawAnswering(block())
    const order = []
    for (let i = 0; i < 5; i++) {
      await userEvent.tab()
      order.push(document.activeElement)
    }
    expect(order).toEqual([field('Region'), field(/Budget/), field(/Note/), field('Include last year'), send()])
    await userEvent.selectOptions(field('Region'), 'West')
    send().focus()
    await userEvent.keyboard('{Enter}')
    expect(sent).toHaveBeenCalledTimes(1)
  })

  it('sends when Enter is pressed in a text field', async () => {
    const { send: sent } = drawAnswering(block([{ label: 'Note', type: 'text', required: true }]))
    await userEvent.type(field('Note'), 'Hello{Enter}')
    expect(sent.mock.calls[0]![1].text).toBe('Report settings\nNote: Hello')
  })

  it('gives every control a label, and marks the required ones', () => {
    drawAnswering(block())
    for (const control of document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select')) {
      expect(control.labels?.length, control.id).toBe(1)
    }
    expect(field('Region').getAttribute('aria-required')).toBe('true')
    expect(field(/Budget/).getAttribute('aria-required')).toBeNull()
    expect(screen.getByText('Budget', { exact: false }).textContent).toBe('Budget (optional)')
  })

  it('has a focus mark on fields and on send', () => {
    expect(styles).toMatch(/\.inlay-input:focus-visible/)
    expect(styles).toMatch(/\.inlay-button:focus-visible/)
  })
})

describe('once answered', () => {
  it('shows the given values and cannot be sent again', async () => {
    const { send: sent } = drawAnswering(block(), { answer: { text: 'x', value: { fields: ['East', '12', 'Hi', true] } } })
    expect(field<HTMLSelectElement>('Region').value).toBe('East')
    expect(field(/Budget/).value).toBe('12')
    expect(field(/Note/).value).toBe('Hi')
    expect(field('Include last year').checked).toBe(true)
    expect([...document.querySelectorAll('input, select')].every(control => control.matches(':disabled'))).toBe(true)
    expect(send().disabled).toBe(true)
    send().click()
    expect(sent).not.toHaveBeenCalled()
    expect(screen.getByText('Sent as your message.')).toBeTruthy()
  })
})
