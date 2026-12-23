import { readFileSync } from 'node:fs'
import type { PluginContribution, TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { contrast as scriptContrast } from '../scripts/lib/color.mjs'
import { metrics } from '../src/blocks/metrics/index.ts'
import plugin from '../src/plugin.tsx'
import { ACCENT_RATIO, accentProblem, contrast } from '../src/theme/accent.ts'
import { DEFAULTS } from '../src/theme/choices.ts'
import { THEME_NAMES, THEME_NOTES, THEMES } from '../src/theme/themes.ts'
import { THEME_COLORS } from '../src/theme/themes/colors.ts'
import { stubContext } from './sdk-stub.tsx'

const page = document.documentElement
const stops: (() => void)[] = []
const TOKENS = readFileSync('src/theme/tokens.css', 'utf8')

afterEach(() => {
  cleanup()
  stops.splice(0).forEach(stop => stop())
  document.head.replaceChildren()
  page.removeAttribute('data-hermes-mode')
  page.removeAttribute('lang')
})

/** The real plugin on a pretend Hermes, with its settings page open and, if asked, one board in a chat. */
async function open({ saved, withBoard = false }: { saved?: unknown; withBoard?: boolean } = {}) {
  const contributions: PluginContribution[] = []
  const stub = stubContext({
    registerMany: list => (contributions.push(...list), () => {}),
    rest: (async () => ({ blocks: [metrics.sample] })) as never
  })
  stops.push(stub.stop)
  if (saved !== undefined) stub.ctx.storage.set('look', saved)
  plugin.register(stub.ctx)
  const directive = contributions[0]!.data as { render: (props: TranscriptDirectiveProps) => ReactNode }
  const Page = () => stub.pages[0]!.render()
  render(
    <>
      <div data-testid="chat">{withBoard && directive.render({ attrs: { id: 'a'.repeat(24) }, sessionId: null, source: '', streaming: false })}</div>
      <div data-testid="settings">
        <Page />
      </div>
    </>
  )
  const settings = within(screen.getByTestId('settings'))
  const preview = settings.getByRole('region', { name: 'Preview' })
  const sample = preview.querySelector<HTMLElement>('.inlay')!
  if (withBoard) await within(screen.getByTestId('chat')).findByText('Revenue')
  const chatBoard = screen.getByTestId('chat').querySelector<HTMLElement>('.inlay')
  const look = () => stub.ctx.storage.get<unknown>('look', null)
  const value = (name: string, node: Element = sample) => getComputedStyle(node).getPropertyValue(name)
  return { ...stub, chatBoard, look, preview, sample, settings, user: userEvent.setup(), value }
}

const group = (name: string) => within(screen.getByRole('group', { name }))
const colorInput = () => screen.getByLabelText<HTMLInputElement>('Pick a color')
const hexInput = () => screen.getByLabelText<HTMLInputElement>(/Or type it/)

describe('the settings page', () => {
  it('is added once, under the plugin\'s name', async () => {
    const { pages } = await open()
    expect(pages.map(({ id, title }) => ({ id, title }))).toEqual([{ id: 'look', title: 'Hermes Inlay' }])
  })

  it('lists thirteen themes by name, with the Hermes theme chosen on a fresh install', async () => {
    await open()
    const radios = group('Theme').getAllByRole<HTMLInputElement>('radio')
    expect(radios).toHaveLength(13)
    expect(radios.map(radio => document.getElementById(radio.getAttribute('aria-labelledby')!)!.textContent)).toEqual(THEMES.map(id => THEME_NAMES[id]))
    for (const id of THEMES) expect(group('Theme').getByRole('radio', { name: THEME_NAMES[id] })).toBeTruthy()
    expect(new Set(Object.values(THEME_NAMES)).size).toBe(13)
    expect(radios.filter(radio => radio.checked).map(radio => radio.value)).toEqual(['hermes'])
  })

  it('gives each of the thirteen themes one line of description, shown under its name and read out with it', async () => {
    await open()
    const radios = group('Theme').getAllByRole<HTMLInputElement>('radio')
    const notes = radios.map(radio => document.getElementById(radio.getAttribute('aria-describedby')!)!)
    expect(notes.map(note => note.textContent)).toEqual(THEMES.map(id => THEME_NOTES[id]))
    // Each line is shown inside its own theme's label, so it is on the page and a click on it picks the theme.
    radios.forEach((radio, at) => expect(radio.labels![0]!.contains(notes[at]!)).toBe(true))
    const lines = Object.values(THEME_NOTES)
    expect(Object.keys(THEME_NOTES).sort()).toEqual([...THEMES].sort())
    expect(new Set(lines).size).toBe(13)
    for (const line of lines) {
      expect(line.trim()).toBe(line)
      expect(line.length, line).toBeGreaterThanOrEqual(10)
      expect(line.length, line).toBeLessThanOrEqual(36)
      expect(line, line).not.toMatch(/[\n.]/)
    }
    // The other groups of choices have no such line.
    for (const radio of [...group('Spacing').getAllByRole('radio'), ...group('Number format').getAllByRole('radio')]) {
      expect(radio.hasAttribute('aria-describedby')).toBe(false)
    }
  })

  it('shows the theme picker, every adjustment and a sample board', async () => {
    const { preview } = await open()
    for (const name of ['Theme', 'Accent color', 'Spacing', 'Number format']) expect(screen.getByRole('group', { name })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reset to defaults' })).toBeTruthy()
    expect(within(preview).getByRole('heading', { name: 'Sample board' })).toBeTruthy()
    // The sample of every block that has a drawing is on it.
    expect(within(preview).getByText('Conversion')).toBeTruthy()
  })

  it('changes the sample board at once when a theme is selected, and saves the choice', async () => {
    const { look, sample, user, value } = await open()
    expect(sample.dataset.inlayTheme).toBe('hermes')
    const title = within(sample).getByText('Sample board')
    await user.click(group('Theme').getByRole('radio', { name: 'Solar Dusk' }))
    expect(sample.dataset.inlayTheme).toBe('solar-dusk')
    // The real theme file is loaded, so the board takes its values.
    expect(value('--inlay-corner')).not.toBe('0.625rem')
    expect(value('--inlay-surface')).toMatch(/^oklch\(/)
    expect(look()).toMatchObject({ theme: 'solar-dusk' })
    // The same elements: the sample was restyled, not drawn again.
    expect(within(sample).getByText('Sample board')).toBe(title)
  })

  it('changes a board that is already in a chat, without a restart', async () => {
    const { chatBoard, user } = await open({ withBoard: true })
    expect(chatBoard!.dataset.inlayTheme).toBe('hermes')
    await user.click(group('Theme').getByRole('radio', { name: 'Lavender' }))
    expect(chatBoard!.dataset.inlayTheme).toBe('lavender')
  })

  it('opens with the saved choices after a restart', async () => {
    const { sample } = await open({ saved: { theme: 'mono-bold', spacing: 'roomy', numbers: 'dot-comma', accent: '#3b6fd4' } })
    expect(group('Theme').getByRole<HTMLInputElement>('radio', { name: 'Mono Bold' }).checked).toBe(true)
    expect(group('Spacing').getByRole<HTMLInputElement>('radio', { name: 'Roomy' }).checked).toBe(true)
    expect(group('Number format').getByRole<HTMLInputElement>('radio', { name: '1.234,5' }).checked).toBe(true)
    expect(colorInput().value).toBe('#3b6fd4')
    expect(sample.dataset.inlayTheme).toBe('mono-bold')
  })

  it('is removed when the plugin is switched off', async () => {
    const { pages, stop } = await open()
    expect(pages).toHaveLength(1)
    stop()
    expect(pages).toEqual([])
  })

  it('is left out on a Hermes without settings pages, and boards still draw', async () => {
    const contributions: PluginContribution[] = []
    const { ctx, pages, stop } = stubContext({
      registerMany: list => (contributions.push(...list), () => {}),
      registerSettingsPage: undefined,
      rest: (async () => ({ blocks: [metrics.sample] })) as never
    })
    stops.push(stop)
    expect(() => plugin.register(ctx)).not.toThrow()
    expect(pages).toEqual([])
    const directive = contributions[0]!.data as { render: (props: TranscriptDirectiveProps) => ReactNode }
    render(<>{directive.render({ attrs: { id: 'a'.repeat(24) }, sessionId: null, source: '', streaming: false })}</>)
    expect(await screen.findByText('Revenue')).toBeTruthy()
    expect(document.querySelector<HTMLElement>('.inlay')!.dataset.inlayTheme).toBe('hermes')
  })

  it('says that choices are stored on this device only', async () => {
    await open()
    expect(screen.getByText(/stored on this device only/)).toBeTruthy()
  })
})

describe('the accent color', () => {
  it('measures contrast the way the contrast script does', () => {
    for (const [a, b] of [['#3b6fd4', '#ffffff'], ['#fff3a0', '#fbfbfc'], ['#000000', '#ffffff'], ['#818cf8', '#2c2825']] as const) {
      expect(contrast(a, b)).toBeCloseTo(scriptContrast(a, b), 10)
    }
    expect(ACCENT_RATIO).toBe(3)
  })

  it("accepts every theme's own accent, so the guard asks no more of a reader than of a theme", () => {
    for (const id of THEMES) for (const mode of ['light', 'dark'] as const) {
      const { accent, surface } = THEME_COLORS[id][mode]
      expect(contrast(accent, surface), `${id} ${mode}`).toBeGreaterThanOrEqual(ACCENT_RATIO)
    }
  })

  it('accepts a color that can be read in light and dark, and puts it on boards at once', async () => {
    const { chatBoard, look, sample, value } = await open({ withBoard: true })
    expect(sample.style.getPropertyValue('--inlay-accent')).toBe('')
    fireEvent.change(colorInput(), { target: { value: '#3b6fd4' } })
    expect(look()).toMatchObject({ accent: '#3b6fd4' })
    expect(value('--inlay-accent')).toBe('#3b6fd4')
    expect(value('--inlay-accent', chatBoard!)).toBe('#3b6fd4')
    expect(hexInput().value).toBe('#3b6fd4')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('refuses a pale yellow on a light theme, says why and keeps the previous accent', async () => {
    const { look, user, value } = await open()
    await user.click(group('Theme').getByRole('radio', { name: 'Mono' }))
    fireEvent.change(colorInput(), { target: { value: '#3b6fd4' } })
    fireEvent.change(colorInput(), { target: { value: '#fff3a0' } })
    const alert = screen.getByRole('alert')
    expect(alert.textContent).toContain('#fff3a0 is too faint on the light version of Mono')
    expect(alert.textContent).toContain('needs 3 to 1')
    expect(alert.textContent).toContain('The accent stays #3b6fd4.')
    expect(look()).toMatchObject({ accent: '#3b6fd4', theme: 'mono' })
    expect(value('--inlay-accent')).toBe('#3b6fd4')
    expect(colorInput().value).toBe('#3b6fd4')
  })

  it("keeps the theme's own accent when the first color picked is refused", async () => {
    const { look, sample } = await open()
    fireEvent.change(colorInput(), { target: { value: '#fff3a0' } })
    expect(screen.getByRole('alert').textContent).toContain("The theme's own accent stays.")
    expect(look()).toBeNull()
    expect(sample.style.getPropertyValue('--inlay-accent')).toBe('')
  })

  it('refuses a color that is too faint in dark only, and names that mode', async () => {
    await open()
    expect(accentProblem('#101010', 'hermes')).toMatchObject({ mode: 'dark' })
    fireEvent.change(colorInput(), { target: { value: '#101010' } })
    expect(screen.getByRole('alert').textContent).toContain('too faint on the dark version of Hermes')
  })

  it('takes a typed color once it is complete, with or without the #', async () => {
    const { look, user } = await open()
    await user.type(hexInput(), '3B6F')
    expect(look()).toBeNull()
    await user.type(hexInput(), 'D4')
    expect(look()).toMatchObject({ accent: '#3b6fd4' })
    expect(hexInput().value).toBe('#3b6fd4')
  })

  it('refuses a typed pale color too, and clears the message when the reader types on', async () => {
    const { look, user } = await open()
    await user.type(hexInput(), '#fff3a0')
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(look()).toBeNull()
    await user.type(hexInput(), '{Backspace}')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it("goes back to the theme's accent with one button", async () => {
    const { look, sample, user } = await open({ saved: { accent: '#3b6fd4' } })
    expect(sample.style.getPropertyValue('--inlay-accent')).toBe('#3b6fd4')
    await user.click(screen.getByRole('button', { name: "Use the theme's accent" }))
    expect(look()).toMatchObject({ accent: null })
    expect(sample.style.getPropertyValue('--inlay-accent')).toBe('')
    expect(screen.getByRole<HTMLButtonElement>('button', { name: "Use the theme's accent" }).disabled).toBe(true)
  })

  it("leaves an accent off a theme it cannot be read on, says so, and brings it back on a theme where it can", async () => {
    // Dark enough for a light surface and light enough for most dark ones, but not for Claymorphism's lighter dark surface.
    const accent = '#6a6a6a'
    expect(accentProblem(accent, 'mono')).toBeNull()
    expect(accentProblem(accent, 'claymorphism')).toMatchObject({ mode: 'dark' })
    const { look, sample, user } = await open({ saved: { theme: 'mono', accent } })
    expect(sample.style.getPropertyValue('--inlay-accent')).toBe(accent)
    await user.click(group('Theme').getByRole('radio', { name: 'Claymorphism' }))
    expect(sample.style.getPropertyValue('--inlay-accent')).toBe('')
    expect(screen.getByText(/Boards use the theme's own accent while this theme is chosen/)).toBeTruthy()
    expect(look()).toMatchObject({ accent })
    await user.click(group('Theme').getByRole('radio', { name: 'Mono' }))
    expect(sample.style.getPropertyValue('--inlay-accent')).toBe(accent)
  })
})

describe('spacing', () => {
  it('multiplies every spacing step by one scale', () => {
    const steps = [...TOKENS.matchAll(/--inlay-space-(\d):\s*([^;]+);/g)].map(found => found[2])
    expect(steps).toEqual(['0.25rem', '0.5rem', '0.75rem', '1rem', '1.25rem'].map(size => `calc(${size} * var(--inlay-space-scale))`))
  })

  it('is regular on a fresh install, and changes the scale on the sample and on a board in a chat', async () => {
    const { chatBoard, look, sample, user, value } = await open({ withBoard: true })
    expect(group('Spacing').getAllByRole('radio').map(radio => (radio as HTMLInputElement).labels![0]!.textContent)).toEqual(['Compact', 'Regular', 'Roomy'])
    expect(group('Spacing').getByRole<HTMLInputElement>('radio', { name: 'Regular' }).checked).toBe(true)
    expect(value('--inlay-space-scale')).toBe('1')
    await user.click(group('Spacing').getByRole('radio', { name: 'Compact' }))
    expect(sample.dataset.inlaySpacing).toBe('compact')
    expect(value('--inlay-space-scale')).toBe('0.75')
    expect(value('--inlay-space-scale', chatBoard!)).toBe('0.75')
    // A step is the scale times its size, so every padding and gap that uses a step shrinks with it.
    const steps = () => [1, 2, 3, 4, 5].map(step => value(`--inlay-space-${step}`, within(sample).getByText('Sample board')))
    expect(steps()).toEqual(['0.25rem', '0.5rem', '0.75rem', '1rem', '1.25rem'].map(size => `calc(${size} * 0.75)`))
    expect(look()).toMatchObject({ spacing: 'compact' })
    await user.click(group('Spacing').getByRole('radio', { name: 'Roomy' }))
    expect(value('--inlay-space-scale')).toBe('1.25')
    expect(steps()[3]).toBe('calc(1rem * 1.25)')
    await user.click(group('Spacing').getByRole('radio', { name: 'Regular' }))
    expect(value('--inlay-space-scale')).toBe('1')
    expect(steps()[3]).toBe('calc(1rem * 1)')
  })

  it('works the same in a named theme, which never sets the scale', async () => {
    const { user, value } = await open({ saved: { theme: 'claymorphism', spacing: 'compact' } })
    expect(value('--inlay-space-scale')).toBe('0.75')
    await user.click(group('Theme').getByRole('radio', { name: 'Mono' }))
    expect(value('--inlay-space-scale')).toBe('0.75')
    for (const id of THEMES.filter(id => id !== 'hermes')) {
      expect(readFileSync(`src/theme/themes/${id}.css`, 'utf8'), id).not.toContain('--inlay-space')
    }
  })
})

describe('reset', () => {
  const CHANGED = { theme: 'lavender', accent: '#3b6fd4', spacing: 'compact', numbers: 'space-comma' }

  it('asks first, then returns every choice to its default', async () => {
    const { chatBoard, look, sample, user, value } = await open({ saved: CHANGED, withBoard: true })
    expect(sample.dataset.inlayTheme).toBe('lavender')
    await user.click(screen.getByRole('button', { name: 'Reset to defaults' }))
    // Nothing has changed yet.
    expect(look()).toEqual(CHANGED)
    const question = screen.getByRole('group', { name: 'Reset to defaults' })
    expect(question.textContent).toContain('Return the theme, accent, spacing and number format to their defaults?')
    await user.click(within(question).getByRole('button', { name: 'Reset' }))
    expect(look()).toBeNull()
    for (const board of [sample, chatBoard!]) {
      expect(board.dataset.inlayTheme).toBe(DEFAULTS.theme)
      expect(board.dataset.inlaySpacing).toBe(DEFAULTS.spacing)
      expect(board.style.getPropertyValue('--inlay-accent')).toBe('')
    }
    expect(value('--inlay-space-scale')).toBe('1')
    expect(group('Theme').getByRole<HTMLInputElement>('radio', { name: 'Hermes' }).checked).toBe(true)
    expect(group('Spacing').getByRole<HTMLInputElement>('radio', { name: 'Regular' }).checked).toBe(true)
    expect(group('Number format').getByRole<HTMLInputElement>('radio', { name: /Automatic/ }).checked).toBe(true)
    expect(hexInput().value).toBe('')
    expect(within(sample).getByText('1,234.5')).toBeTruthy()
    expect(screen.getByText('Every choice is back to its default.')).toBeTruthy()
    // The keyboard is back on the button that started it.
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Reset to defaults' }))
  })

  it('changes nothing when the reader cancels', async () => {
    const { look, sample, user } = await open({ saved: CHANGED })
    await user.click(screen.getByRole('button', { name: 'Reset to defaults' }))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Reset' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(look()).toEqual(CHANGED)
    expect(sample.dataset.inlayTheme).toBe('lavender')
    expect(screen.queryByRole('button', { name: 'Reset' })).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Reset to defaults' }))
  })
})

describe('keyboard and screen reader', () => {
  it('reaches every control with Tab, in the order they are shown', async () => {
    const { user } = await open({ saved: { accent: '#3b6fd4' } })
    const stopsAt: (Element | null)[] = []
    for (let i = 0; i < 7; i += 1) {
      await user.tab()
      stopsAt.push(document.activeElement)
    }
    expect(stopsAt).toEqual([
      group('Theme').getByRole('radio', { name: 'Hermes' }),
      colorInput(),
      hexInput(),
      screen.getByRole('button', { name: "Use the theme's accent" }),
      group('Spacing').getByRole('radio', { name: 'Regular' }),
      group('Number format').getByRole('radio', { name: /Automatic/ }),
      screen.getByRole('button', { name: 'Reset to defaults' })
    ])
    await user.tab({ shift: true })
    expect(document.activeElement).toBe(group('Number format').getByRole('radio', { name: /Automatic/ }))
  })

  it('picks a theme, a spacing and a number format with the arrow keys', async () => {
    const { look, sample, user } = await open()
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(sample.dataset.inlayTheme).toBe(THEMES[1])
    expect(document.activeElement).toBe(group('Theme').getByRole('radio', { name: THEME_NAMES[THEMES[1]] }))
    await user.keyboard('{ArrowUp}')
    expect(sample.dataset.inlayTheme).toBe('hermes')
    group('Spacing').getByRole<HTMLInputElement>('radio', { name: 'Regular' }).focus()
    await user.keyboard('{ArrowUp}')
    group('Number format').getByRole<HTMLInputElement>('radio', { name: /Automatic/ }).focus()
    await user.keyboard('{ArrowDown}')
    expect(look()).toMatchObject({ spacing: 'compact', numbers: 'comma-dot' })
  })

  it('resets by keyboard alone', async () => {
    const { look, user } = await open({ saved: { theme: 'mono' } })
    screen.getByRole<HTMLButtonElement>('button', { name: 'Reset to defaults' }).focus()
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Reset' }))
    await user.keyboard('{Enter}')
    expect(look()).toBeNull()
  })

  it('gives every control a label, and every group of choices a name', async () => {
    const { settings } = await open({ saved: { accent: '#3b6fd4' } })
    const root = screen.getByTestId('settings')
    const controls = [...root.querySelectorAll<HTMLElement>('input, button, select, textarea')]
    // The sample board holds controls of its own, such as a table's sort buttons. They are named too, but are not settings.
    const preview = settings.getByRole('region', { name: 'Preview' })
    expect(controls.filter(control => !preview.contains(control)).length).toBe(13 + 2 + 1 + 3 + 4 + 1)
    expect(controls.some(control => preview.contains(control))).toBe(true)
    for (const control of controls) {
      const name = control instanceof HTMLInputElement ? control.labels?.[0]?.textContent : control.textContent
      expect(name?.trim(), control.outerHTML).toBeTruthy()
    }
    expect(settings.getAllByRole('group').filter(node => !preview.contains(node)).map(node => node.querySelector('legend')?.textContent)).toEqual(['Theme', 'Accent color', 'Spacing', 'Number format'])
    for (const radio of settings.getAllByRole<HTMLInputElement>('radio')) expect(radio.closest('fieldset')?.querySelector('legend')).toBeTruthy()
    // The two accent fields point at the note that explains what is refused.
    for (const input of [colorInput(), hexInput()]) {
      expect(document.getElementById(input.getAttribute('aria-describedby')!)!.textContent).toContain('pale or very dark color is refused')
    }
    expect(settings.getByRole('region', { name: 'Preview' })).toBeTruthy()
  })

  it('announces a refused color and a finished reset', async () => {
    const { user } = await open()
    fireEvent.change(colorInput(), { target: { value: '#fff3a0' } })
    expect(screen.getByRole('alert').textContent).toContain('too faint')
    await user.click(screen.getByRole('button', { name: 'Reset to defaults' }))
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getAllByRole('status').some(node => node.textContent === 'Every choice is back to its default.')).toBe(true)
  })
})

it('keeps the settings page styles out of every board and out of the rest of Hermes', async () => {
  await open()
  act(() => {})
  const css = readFileSync('src/settings/settings.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const outer = [...css.matchAll(/^([^\s@}][^{]*)\{/gm)].map(found => found[1]!.trim())
  expect(outer.length).toBeGreaterThan(0)
  for (const selector of outer) expect(selector).toMatch(/^\.inlay-settings\b|^\.inlay\.inlay\.inlay \.inlay-sample-/)
})
