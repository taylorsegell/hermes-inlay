import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { formatNumber } from '../../core/format.ts'
import { Metrics } from './Metrics.tsx'
import type { MetricsData } from './schema.ts'

afterEach(cleanup)
const draw = (...metrics: MetricsData['metrics']) => render(<Metrics data={{ type: 'metrics', metrics }} />)

it.each([1, 6])('shows %i metrics in order', count => {
  draw(...Array.from({ length: count }, (_, i) => ({ label: `M${i}`, value: `V${i}` })))
  expect(screen.getAllByRole('listitem').map(item => item.textContent)).toEqual(Array.from({ length: count }, (_, i) => `M${i}V${i}`))
})

describe('change', () => {
  for (const [direction, word] of [['up', 'Up'], ['down', 'Down'], ['flat', 'Flat']] as const) {
    it.each(['good', 'bad', 'neutral'] as const)(`says ${word} in words and marks it %s`, meaning => {
      draw({ label: 'A', value: 1, change: { value: '7 fewer', direction, meaning } })
      const change = document.querySelector('.inlay-change')!
      expect(change.textContent).toBe(`${word}: 7 fewer`)
      expect(change.getAttribute('data-meaning')).toBe(meaning)
      expect(change.querySelector('svg')).toBeTruthy()
    })
  }
  it('leaves no gap when there is none', () => {
    draw({ label: 'A', value: 1 })
    expect(document.querySelector('.inlay-change')).toBeNull()
  })
})

it('shows markup as ordinary text', () => {
  draw({ label: '<b>Revenue</b>', value: '<img src=x>' })
  expect(screen.getByText('<b>Revenue</b>')).toBeTruthy()
  expect(document.querySelector('b, img')).toBeNull()
})

it('formats numbers', () => {
  expect(formatNumber(48250, 'currency', 'USD')).toBe('$48,250')
  expect(formatNumber(1200.5, 'currency', 'USD')).toBe('$1,200.50')
  expect(formatNumber(-3.1, 'percent')).toBe('-3.1%')
  expect(formatNumber(1234.567)).toBe('1,234.57')
  expect(formatNumber(0.00432)).toBe('0.0043')
})
