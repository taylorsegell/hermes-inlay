import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { BlockFrame } from '../../core/BlockFrame.tsx'
import { checkBoard } from '../../core/board.ts'
import styles from './callout.css'
import { callout } from './index.ts'
import { TONE_LABELS, TONES } from './schema.ts'

afterEach(cleanup)

const board = (block: object) => checkBoard({ blocks: [{ type: 'callout', ...block }] })
const draw = (block: object) => render(<BlockFrame block={board(block).blocks[0]!} />)
const note = () => screen.getByRole('note')

describe('tones', () => {
  it('has exactly the four tones', () => {
    expect(TONES).toEqual(['info', 'good', 'warning', 'bad'])
  })

  it.each([
    ['info', 'Note'],
    ['good', 'Good news'],
    ['warning', 'Warning'],
    ['bad', 'Problem']
  ] as const)('%s is read as "%s" before the message', (tone, label) => {
    draw({ tone, message: 'Check the figures.' })
    expect(TONE_LABELS[tone]).toBe(label)
    expect(note().textContent).toBe(`${label}: Check the figures.`)
    // The label is for assistive technology: present in the page, hidden from sight.
    expect(note().querySelector('.inlay-hidden')?.textContent).toBe(`${label}: `)
    expect(note().getAttribute('data-tone')).toBe(tone)
  })

  it('reads the label before the title too', () => {
    draw({ tone: 'warning', title: 'Renewal at risk', message: 'Their contract ends soon.' })
    expect(note().textContent).toBe('Warning: Renewal at riskTheir contract ends soon.')
  })

  it('gives each tone its own icon, hidden from assistive technology', () => {
    const shapes = TONES.map(tone => {
      const { unmount } = draw({ tone, message: 'M' })
      const icon = note().querySelector('svg.inlay-callout-icon')!
      expect(icon.getAttribute('aria-hidden')).toBe('true')
      const shape = icon.querySelector('path')!.getAttribute('d')
      unmount()
      return shape
    })
    expect(new Set(shapes).size).toBe(4)
    // The warning is the only one drawn as a triangle and not a circle.
    expect(shapes.filter(shape => shape?.includes('A6.25'))).toHaveLength(3)
  })

  it('colors each tone from its own variable', () => {
    expect(styles).toMatch(/\.inlay-callout-icon \{[^}]*color: var\(--inlay-accent\);/)
    for (const [tone, variable] of [['good', '--inlay-good'], ['warning', '--inlay-warn'], ['bad', '--inlay-bad']]) {
      expect(styles).toContain(`.inlay-callout[data-tone='${tone}'] .inlay-callout-icon {\n    color: var(${variable});`)
      expect(styles).toContain(`.inlay-callout[data-tone='${tone}'] {\n    border-inline-start-color: var(${variable});`)
    }
  })
})

describe('an unknown tone', () => {
  it.each(['danger', 'Warning', '', 7, null])('%j is refused with the four tones listed', tone => {
    expect(board({ tone, message: 'M' }).problems).toEqual([{ block: 1, field: 'tone', message: 'must be one of: info, good, warning, bad' }])
  })

  it('is refused when the tone is left out', () => {
    expect(board({ message: 'M' }).problems).toEqual([{ block: 1, field: 'tone', message: 'must be one of: info, good, warning, bad' }])
  })

  it('draws a problem and no callout', () => {
    draw({ tone: 'danger', message: 'M' })
    expect(screen.getByRole('alert').textContent).toContain('tone must be one of: info, good, warning, bad')
    expect(screen.queryByRole('note')).toBeNull()
  })
})

describe('markup in the message', () => {
  const MARKUP = '<script>window.ran = true</script> <img src=x onerror="window.ran = true"> <b>bold</b> **stars** [link](https://example.com)'

  it('is shown as written and nothing runs', () => {
    draw({ tone: 'info', title: '<i>Title</i>', message: MARKUP })
    expect(note().querySelector('.inlay-callout-message')?.textContent).toBe(MARKUP)
    expect(note().querySelector('.inlay-callout-title')?.textContent).toBe('<i>Title</i>')
    expect(document.querySelector('script, img, b, i, a, strong')).toBeNull()
    expect((window as { ran?: boolean }).ran).toBeUndefined()
  })

  it('is accepted by the check', () => {
    expect(board({ tone: 'info', message: MARKUP }).problems).toEqual([])
  })
})

describe('the title', () => {
  it('is drawn once, inside the callout', () => {
    expect(callout.ownTitle).toBe(true)
    draw({ tone: 'good', title: 'Target met', message: 'Three weeks early.' })
    expect(screen.getAllByText('Target met')).toHaveLength(1)
    expect(note().contains(screen.getByText('Target met'))).toBe(true)
    expect(document.querySelector('.inlay-title')).toBeNull()
  })

  it('leaves no gap when there is none', () => {
    draw({ tone: 'good', message: 'Three weeks early.' })
    expect(document.querySelector('.inlay-callout-title')).toBeNull()
  })
})

it('refuses a missing, blank or long message', () => {
  expect(board({ tone: 'info' }).problems).toEqual([{ block: 1, field: 'message', message: 'is missing' }])
  expect(board({ tone: 'info', message: ' ' }).problems).toEqual([{ block: 1, field: 'message', message: 'must not be blank' }])
  expect(board({ tone: 'info', message: 'm'.repeat(500) }).problems).toEqual([])
  expect(board({ tone: 'info', message: 'm'.repeat(501) }).problems).toEqual([
    { block: 1, field: 'message', message: 'has more than the limit of 500 characters' }
  ])
})
