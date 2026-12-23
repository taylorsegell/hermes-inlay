import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import written from '../../../schema/blocks.json'
import { BlockFrame } from '../../core/BlockFrame.tsx'
import { checkBoard } from '../../core/board.ts'
import { text } from './index.ts'
import { paragraphs, TEXT_LIMIT } from './schema.ts'
import styles from './text.css'

afterEach(cleanup)

const board = (value: unknown, extra: object = {}) => checkBoard({ blocks: [{ type: 'text', text: value, ...extra }] })
const draw = (value: string, extra: object = {}) => render(<BlockFrame block={board(value, extra).blocks[0]!} />)
const shown = () => [...document.querySelectorAll('.inlay-paragraph')].map(paragraph => paragraph.textContent)

it('is a block of the plugin with a drawing', () => {
  expect(text.Component).toBeDefined()
  expect(text.slots).toBeUndefined()
})

describe('paragraphs', () => {
  it('shows two paragraphs as two elements with a gap between them', () => {
    draw('First paragraph.\n\nSecond paragraph.')
    expect(shown()).toEqual(['First paragraph.', 'Second paragraph.'])
    expect(document.querySelectorAll('.inlay-text > p')).toHaveLength(2)
    expect(styles).toMatch(/\.inlay-text \{[^}]*display: grid;[^}]*gap: var\(--inlay-space-3\);/)
  })

  it('treats several blank lines, and lines of spaces, as one break', () => {
    expect(paragraphs('\n\nOne\n \t\n\n\nTwo\r\n\r\nThree\n')).toEqual(['One', 'Two', 'Three'])
  })

  it('shows the title above the paragraphs', () => {
    draw('Body', { title: 'What changed' })
    expect(screen.getByRole('heading').textContent).toBe('What changed')
    expect(shown()).toEqual(['Body'])
  })
})

describe('line breaks', () => {
  it('keeps them inside a paragraph', () => {
    draw('Two things to watch:\nsupport tickets\r\nthe launch\n\nNext paragraph')
    expect(shown()).toEqual(['Two things to watch:\nsupport tickets\nthe launch', 'Next paragraph'])
  })

  it('has the style that makes a kept line break show', () => {
    expect(styles).toMatch(/\.inlay-paragraph \{[^}]*white-space: pre-wrap;/)
  })

  it('keeps the indent of a line', () => {
    draw('Total\n  of which renewals')
    expect(shown()).toEqual(['Total\n  of which renewals'])
  })
})

describe('markup', () => {
  const MARKUP = '<script>window.ran = true</script> <img src=x onerror="window.ran = true"> <b>bold</b> **stars** # heading [link](https://example.com) `code`'

  it('is shown as written and nothing runs', () => {
    draw(MARKUP, { title: '<i>Title</i>' })
    expect(shown()).toEqual([MARKUP])
    expect(screen.getByRole('heading').textContent).toBe('<i>Title</i>')
    expect(document.querySelector('script, img, b, i, a, strong, h1, code')).toBeNull()
    expect((window as { ran?: boolean }).ran).toBeUndefined()
  })

  it('is accepted by the check', () => {
    expect(board(MARKUP).problems).toEqual([])
  })
})

describe(`the limit of ${TEXT_LIMIT} characters`, () => {
  it('accepts text at the limit', () => {
    expect(board('a'.repeat(2000)).problems).toEqual([])
  })

  it('refuses one character more', () => {
    expect(board('a'.repeat(2001)).problems).toEqual([
      { block: 1, field: 'text', message: 'has 2001 characters, the limit is 2000. Put long prose in the reply itself.' }
    ])
  })

  it('refuses 2,500 characters, states the limit and says where long prose goes', () => {
    const [problem, ...others] = board('word '.repeat(500)).problems
    expect(others).toEqual([])
    expect(problem?.message).toContain('2500 characters')
    expect(problem?.message).toContain('the limit is 2000')
    expect(problem?.message).toContain('in the reply itself')
  })

  it('counts an emoji as one character', () => {
    expect(board('😀'.repeat(2000)).problems).toEqual([])
    expect(board('😀'.repeat(2001)).problems[0]?.message).toContain('has 2001 characters')
  })

  it('counts every paragraph and line break towards the total', () => {
    const half = 'a'.repeat(1000)
    expect(board(`${half}\n\n${half.slice(2)}`).problems).toEqual([])
    expect(board(`${half}\n\n${half}`).problems[0]?.message).toContain('has 2002 characters')
  })

  it('draws a problem and not the text when the limit is broken', () => {
    draw('a'.repeat(2500))
    expect(screen.getByRole('alert').textContent).toContain('the limit is 2000')
    expect(shown()).toEqual([])
  })

  it('tells the agent the limit, and where long prose goes, in the written schema', () => {
    const field = written.blocks.text.properties.text
    expect(field.description).toContain('up to 2000 characters')
    expect(field.description).toContain('in the reply itself')
    expect(field).not.toHaveProperty('maxLength')
  })
})

it('refuses blank text and text that is not a string', () => {
  expect(board(' \n ').problems).toEqual([{ block: 1, field: 'text', message: 'must not be blank' }])
  expect(board(['a', 'b']).problems).toEqual([{ block: 1, field: 'text', message: 'must be a string' }])
  expect(board(undefined).problems).toEqual([{ block: 1, field: 'text', message: 'is missing' }])
})
