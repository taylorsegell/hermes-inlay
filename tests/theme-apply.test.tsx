import type { PluginContribution, TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import { act, cleanup, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, expect, it } from 'vitest'
import { themeCss } from '../scripts/lib/theme-css.mjs'
import { metrics } from '../src/blocks/metrics/index.ts'
import { Board } from '../src/core/Board.tsx'
import { createLoader } from '../src/core/load.ts'
import plugin from '../src/plugin.tsx'
import { createChoices } from '../src/theme/choices.ts'
import { themeStyles } from '../src/theme/themes/index.ts'
import { stubContext } from './sdk-stub.tsx'

const ID = 'a'.repeat(24)
const page = document.documentElement
const stops: (() => void)[] = []

afterEach(() => {
  cleanup()
  stops.splice(0).forEach(stop => stop())
  document.head.replaceChildren()
  page.removeAttribute('data-hermes-mode')
  page.className = ''
})

// Invented values in the shape every generated theme file takes, so each test can name the exact value it
// expects. The real theme files are taken out below, and tests/themes.test.tsx draws boards with them.
const MONO = themeCss('mono', {
  light: { '--inlay-surface': '#ffffff', '--inlay-ink': '#111111', '--inlay-series-1': '#222222' },
  dark: { '--inlay-surface': '#000000', '--inlay-ink': '#eeeeee', '--inlay-series-1': '#dddddd' }
})
const GRAPHITE = themeCss('graphite', { light: { '--inlay-surface': '#f0f0f0' }, dark: { '--inlay-surface': '#101010' } })

/** The real plugin on a pretend Hermes, with one board on screen and two theme files loaded. */
async function start() {
  const contributions: PluginContribution[] = []
  const { ctx, stop } = stubContext({
    registerMany: list => (contributions.push(...list), () => {}),
    rest: (async () => ({ blocks: [metrics.sample] })) as never
  })
  stops.push(stop)
  plugin.register(ctx)
  const own = document.querySelector('style[data-plugin]')!
  expect(own.textContent).toContain(themeStyles)
  own.textContent = own.textContent.replace(themeStyles, '')
  const themes = document.createElement('style')
  // The two app colors stand in for the ones Hermes sets on its page.
  themes.textContent = `:root { --ui-widget-surface-background: #fafafa; --ui-text-primary: #1c1c1e; }\n${MONO}${GRAPHITE}`
  document.head.append(themes)
  const directive = contributions[0]!.data as { render: (props: TranscriptDirectiveProps) => ReactNode }
  render(<>{directive.render({ attrs: { id: ID }, sessionId: null, source: '', streaming: false })}</>)
  await screen.findByText('Revenue')
  const board = document.querySelector<HTMLElement>('.inlay')!
  const value = (name: string, node: Element = board) => getComputedStyle(node).getPropertyValue(name)
  /** What the settings page in another window does. */
  const choose = (theme: string) =>
    act(() => {
      ctx.storage.set('look', { theme })
      window.dispatchEvent(new StorageEvent('storage'))
    })
  return { board, choose, ctx, value }
}

/** jsdom reports a light system unless the page declares itself dark, which stands in for a dark system here. */
function systemIsDark() {
  const meta = document.createElement('meta')
  meta.name = 'color-scheme'
  meta.content = 'dark'
  document.head.append(meta)
  expect(matchMedia('(prefers-color-scheme: dark)').matches).toBe(true)
}

it('marks a board with the Hermes theme on a fresh install, which sets no values of its own', async () => {
  const { board, value } = await start()
  expect(board.dataset.inlayTheme).toBe('hermes')
  expect(value('--inlay-surface')).toBe('#fafafa')
})

it('updates a board that is already on screen when the choice changes, without drawing it again', async () => {
  const { board, choose, value } = await start()
  const text = screen.getByText('Revenue')
  choose('mono')
  expect(board.dataset.inlayTheme).toBe('mono')
  expect(value('--inlay-surface')).toBe('#ffffff')
  expect(value('--inlay-ink', text)).toBe('#111111')
  choose('graphite')
  expect(value('--inlay-surface')).toBe('#f0f0f0')
  // A value the theme does not set keeps its default.
  expect(value('--inlay-ink')).toBe('#1c1c1e')
  choose('hermes')
  expect(value('--inlay-surface')).toBe('#fafafa')
  // The same elements throughout: nothing was loaded or drawn again.
  expect(document.querySelector('.inlay')).toBe(board)
  expect(screen.getByText('Revenue')).toBe(text)
})

it('updates every board on screen at once', async () => {
  const { ctx, stop } = stubContext({ rest: (async () => ({ blocks: [metrics.sample] })) as never })
  stops.push(stop)
  const [loader, choices] = [createLoader(ctx), createChoices(ctx)]
  render(
    <>
      <Board attrs={{ id: ID }} choices={choices} loader={loader} streaming={false} />
      <Board attrs={{ id: 'b'.repeat(24) }} choices={choices} loader={loader} streaming={false} />
    </>
  )
  await screen.findAllByText('Revenue')
  act(() => choices.set({ theme: 'claymorphism' }))
  expect([...document.querySelectorAll<HTMLElement>('.inlay')].map(board => board.dataset.inlayTheme)).toEqual(['claymorphism', 'claymorphism'])
})

it('draws in the Hermes theme when the saved name is not recognized, and shows no error', async () => {
  const { board, choose } = await start()
  choose('mono')
  choose('neon-nights')
  expect(board.dataset.inlayTheme).toBe('hermes')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getByText('Revenue')).toBeTruthy()
})

it("follows the app's mode: a chosen theme changes with data-hermes-mode", async () => {
  const { choose, value } = await start()
  choose('mono')
  page.setAttribute('data-hermes-mode', 'light')
  expect(value('--inlay-surface')).toBe('#ffffff')
  page.setAttribute('data-hermes-mode', 'dark')
  expect([value('--inlay-surface'), value('--inlay-ink'), value('--inlay-series-1')]).toEqual(['#000000', '#eeeeee', '#dddddd'])
  page.setAttribute('data-hermes-mode', 'light')
  expect([value('--inlay-surface'), value('--inlay-ink'), value('--inlay-series-1')]).toEqual(['#ffffff', '#111111', '#222222'])
})

it("keeps to the app's mode when the system says otherwise", async () => {
  const { choose, value } = await start()
  choose('mono')
  systemIsDark()
  page.setAttribute('data-hermes-mode', 'light')
  expect(value('--inlay-surface')).toBe('#ffffff')
})

it('follows the system when the mode attribute is missing', async () => {
  const { choose, value } = await start()
  choose('mono')
  expect(page.hasAttribute('data-hermes-mode')).toBe(false)
  expect(value('--inlay-surface')).toBe('#ffffff')
  systemIsDark()
  expect([value('--inlay-surface'), value('--inlay-ink'), value('--inlay-series-1')]).toEqual(['#000000', '#eeeeee', '#dddddd'])
})

it("keeps a theme's own series colors when Hermes marks the page dark only by its class", async () => {
  const { choose, value } = await start()
  // With no theme chosen the default dark series colors apply.
  page.className = 'dark'
  expect(value('--inlay-series-1')).toBe('#4790d8')
  choose('mono')
  expect(value('--inlay-series-1')).toBe('#222222')
})

it('changes nothing outside a board', async () => {
  const { choose } = await start()
  const outside = document.createElement('p')
  document.body.append(outside)
  choose('mono')
  page.setAttribute('data-hermes-mode', 'dark')
  expect(getComputedStyle(outside).getPropertyValue('--inlay-surface')).toBe('')
  expect(getComputedStyle(document.body).getPropertyValue('--inlay-surface')).toBe('')
  outside.remove()
})
