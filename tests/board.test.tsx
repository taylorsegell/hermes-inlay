import type { PluginContext, PluginContribution, TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { chart } from '../src/blocks/chart/index.ts'
import { metrics } from '../src/blocks/metrics/index.ts'
import plugin from '../src/plugin.tsx'
import { stubContext } from './sdk-stub.tsx'

afterEach(() => {
  cleanup()
  document.head.replaceChildren()
})

const ID = 'a'.repeat(24)

/** Registers the real plugin against a pretend Hermes whose backend is `rest`. */
function start(rest: (path: string) => Promise<unknown> = async () => ({ blocks: [metrics.sample] })) {
  const calls = vi.fn(rest)
  const contributions: PluginContribution[] = []
  const { ctx, stop } = stubContext({
    registerMany: list => (contributions.push(...list), () => {}),
    rest: calls as PluginContext['rest']
  })
  plugin.register(ctx)
  const directive = contributions[0]!.data as { name: string; render: (props: TranscriptDirectiveProps) => ReactNode }
  const tag = (attrs: Record<string, string> = { id: ID }, streaming = false) => (
    <>{directive.render({ attrs, sessionId: null, source: '', streaming })}</>
  )
  return { calls, contributions, directive, stop, tag }
}

it('registers the tag, adds its styles once and removes them when switched off', () => {
  const { directive, stop } = start()
  expect(directive.name).toBe('hermes-inlay')
  expect(document.querySelectorAll('style[data-plugin="hermes-inlay"]')).toHaveLength(1)
  stop()
  expect(document.querySelector('style')).toBeNull()
})

it('draws only its own tag, so a tag under the old name is left to Hermes as plain text', () => {
  const { contributions } = start()
  expect(contributions.map(item => (item.data as { name: string }).name)).toEqual(['hermes-inlay'])
})

it('shows a loading state, then the board', async () => {
  const { calls, tag } = start()
  render(tag({ id: ID, blocks: 'metrics,nonsense,table' }))
  expect(screen.getByRole('status').getAttribute('aria-busy')).toBe('true')
  expect([...document.querySelectorAll('[data-shape]')].map(node => node.getAttribute('data-shape'))).toEqual(['metrics', 'table'])
  expect(await screen.findByText('Revenue')).toBeTruthy()
  expect(screen.queryByRole('status')).toBeNull()
  expect(calls).toHaveBeenCalledWith(`/boards/${ID}`, expect.anything())
})

it('waits for a tag that is still arriving, then draws before the reply ends', async () => {
  const { calls, tag } = start()
  const view = render(tag({}, true))
  expect(screen.getByRole('status')).toBeTruthy()
  expect(calls).not.toHaveBeenCalled()
  view.rerender(tag({ id: ID }, true))
  expect(await screen.findByText('Revenue')).toBeTruthy()
})

it('refuses a malformed id without asking for it', () => {
  const { calls, tag } = start()
  render(tag({ id: '../config' }))
  expect(screen.getByRole('alert').textContent).toContain('not found')
  expect(calls).not.toHaveBeenCalled()
})

it('explains a board that does not exist, with no retry', async () => {
  const { tag } = start(() => Promise.reject(new Error('404: {"detail":"board not found"}')))
  render(tag())
  expect((await screen.findByRole('alert')).textContent).toContain('was not found for the active agent')
  expect(screen.queryByRole('button')).toBeNull()
})

it('retries after Hermes comes back', async () => {
  let up = false
  const { tag } = start(async () => {
    if (!up) throw new Error('connection refused')
    return { blocks: [metrics.sample] }
  })
  render(tag())
  expect((await screen.findByRole('alert')).textContent).toContain('not answering')
  up = true
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Revenue')).toBeTruthy()
})

it('does not fetch a board twice', async () => {
  const { calls, tag } = start()
  const view = render(tag())
  await screen.findByText('Revenue')
  view.unmount()
  render(tag())
  expect(screen.getByText('Revenue')).toBeTruthy()
  await waitFor(() => expect(calls).toHaveBeenCalledTimes(1))
})

it('draws the good blocks around a bad one and names the field at fault', async () => {
  const bad = { type: 'metrics', metrics: Array.from({ length: 7 }, (_, i) => ({ label: `M${i}`, value: i })) }
  const other = { type: 'metrics', metrics: [{ label: 'Second', value: 2 }] }
  const { tag } = start(async () => ({ title: 'Week', blocks: [metrics.sample, bad, other] }))
  render(tag())
  expect(await screen.findByText('Second')).toBeTruthy()
  expect(screen.getByText('Revenue')).toBeTruthy()
  expect(screen.getByRole('alert').textContent).toContain('metrics has more than the limit of 6 items')
  expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Week')
})

it('contains a drawing that throws', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const before = chart.Component
  chart.Component = () => {
    throw new Error('broken')
  }
  try {
    const { tag } = start(async () => ({ blocks: [chart.sample, metrics.sample] }))
    render(tag())
    expect((await screen.findByRole('alert')).textContent).toContain('chart could not be drawn')
    expect(screen.getByText('Open tickets')).toBeTruthy()
  } finally {
    chart.Component = before
    error.mockRestore()
  }
})

it('shows the empty and damaged states', async () => {
  const { tag } = start(async () => ({ blocks: [] }))
  render(tag())
  expect((await screen.findByRole('alert')).textContent).toContain('damaged')
})
