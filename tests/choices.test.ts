import type { PluginStorage } from '@hermes/plugin-sdk'
import { afterEach, expect, it, vi } from 'vitest'
import { createChoices, DEFAULTS } from '../src/theme/choices.ts'
import { THEMES } from '../src/theme/themes.ts'
import { stubContext } from './sdk-stub.tsx'

const stops: (() => void)[] = []
afterEach(() => stops.splice(0).forEach(stop => stop()))

/** A store on a pretend Hermes. Pass the `storage` of an earlier one to stand for the same device. */
function start(storage?: PluginStorage) {
  const { ctx, stop } = stubContext(storage ? { storage } : {})
  stops.push(stop)
  return { choices: createChoices(ctx), storage: ctx.storage, stop }
}

/** What another Hermes window does: it writes the shared storage, and this window is told. */
function fromAnotherWindow(storage: PluginStorage, saved: unknown) {
  storage.set('look', saved)
  window.dispatchEvent(new StorageEvent('storage', { key: 'hermes.plugin.hermes-inlay.look' }))
}

it('offers thirteen themes, with Hermes first', () => {
  expect(THEMES).toHaveLength(13)
  expect(new Set(THEMES).size).toBe(13)
  expect(THEMES[0]).toBe('hermes')
})

it('starts a fresh install on the Hermes theme, regular spacing and automatic numbers', () => {
  const { choices, storage } = start()
  expect(choices.get()).toEqual({ theme: 'hermes', accent: null, spacing: 'regular', numbers: 'auto' })
  expect(choices.get()).toEqual(DEFAULTS)
  // Reading the defaults saves nothing.
  expect(storage.get('look', 'nothing saved')).toBe('nothing saved')
})

it('falls back to the Hermes theme when the saved name is not one of the thirteen', () => {
  const { storage } = start()
  storage.set('look', { theme: 'neon-nights', spacing: 'compact' })
  const { choices } = start(storage)
  // The spacing that was recognized is kept.
  expect(choices.get()).toEqual({ ...DEFAULTS, spacing: 'compact' })
})

it.each([
  ['text', 'mono'],
  ['a list', ['mono']],
  ['a number', 7],
  ['null', null],
  ['values of the wrong kind', { theme: 3, accent: 'red', spacing: 'huge', numbers: {} }],
  ['an accent that is not a full hex color', { accent: '#fff' }]
])('falls back to the defaults when the saved data is %s', (_, saved) => {
  const { storage } = start()
  storage.set('look', saved)
  expect(start(storage).choices.get()).toEqual(DEFAULTS)
})

it('falls back to the defaults when storage fails or is missing, and still takes a choice', () => {
  const broken: PluginStorage = {
    get() {
      throw new Error('storage is off')
    },
    set() {
      throw new Error('storage is off')
    },
    remove() {
      throw new Error('storage is off')
    }
  }
  for (const storage of [broken, undefined as unknown as PluginStorage]) {
    const { ctx, stop } = stubContext({ storage })
    stops.push(stop)
    const choices = createChoices(ctx)
    expect(choices.get()).toEqual(DEFAULTS)
    choices.set({ theme: 'mono' })
    expect(choices.get().theme).toBe('mono')
    choices.reset()
    expect(choices.get()).toEqual(DEFAULTS)
  }
})

it('keeps a choice across a restart', () => {
  const first = start()
  first.choices.set({ theme: 'lavender', accent: '#3B6FD4', spacing: 'roomy', numbers: 'dot-comma' })
  first.stop()
  const { choices } = start(first.storage)
  expect(choices.get()).toEqual({ theme: 'lavender', accent: '#3b6fd4', spacing: 'roomy', numbers: 'dot-comma' })
})

it('changes one choice and leaves the others', () => {
  const { choices } = start()
  choices.set({ theme: 'sage-garden' })
  choices.set({ spacing: 'compact' })
  expect(choices.get()).toEqual({ ...DEFAULTS, theme: 'sage-garden', spacing: 'compact' })
})

it('refuses a value it does not know and keeps the rest of the change', () => {
  const { choices } = start()
  choices.set({ theme: 'neon-nights' as never, numbers: 'space-comma' })
  expect(choices.get()).toEqual({ ...DEFAULTS, numbers: 'space-comma' })
})

it('tells its listeners once per change, and not when nothing changed', () => {
  const { choices } = start()
  const heard = vi.fn()
  const stop = choices.subscribe(heard)
  const before = choices.get()
  choices.set({ theme: 'hermes' })
  expect(heard).not.toHaveBeenCalled()
  expect(choices.get()).toBe(before)
  choices.set({ theme: 'mono' })
  expect(heard).toHaveBeenCalledTimes(1)
  stop()
  choices.set({ theme: 'graphite' })
  expect(heard).toHaveBeenCalledTimes(1)
})

it('picks up a change made in another window', () => {
  const { choices, storage } = start()
  const heard = vi.fn()
  choices.subscribe(heard)
  fromAnotherWindow(storage, { theme: 'solar-dusk', accent: null, spacing: 'regular', numbers: 'auto' })
  expect(choices.get().theme).toBe('solar-dusk')
  expect(heard).toHaveBeenCalledTimes(1)
  // The other window resets: the saved value is removed.
  storage.remove('look')
  window.dispatchEvent(new StorageEvent('storage', { key: null }))
  expect(choices.get()).toEqual(DEFAULTS)
  expect(heard).toHaveBeenCalledTimes(2)
})

it('falls back to the Hermes theme when another window saves a name it does not know', () => {
  const { choices, storage } = start()
  choices.set({ theme: 'mono' })
  fromAnotherWindow(storage, { theme: 'from-a-newer-version' })
  expect(choices.get().theme).toBe('hermes')
})

it('returns every choice to its default on reset, and removes the saved value', () => {
  const { choices, storage } = start()
  choices.set({ theme: 'deep-tech', accent: '#aa3366', spacing: 'compact', numbers: 'comma-dot' })
  choices.reset()
  expect(choices.get()).toEqual(DEFAULTS)
  expect(storage.get('look', 'nothing saved')).toBe('nothing saved')
})

it('stops listening to other windows when the plugin is switched off', () => {
  const { choices, storage, stop } = start()
  const heard = vi.fn()
  choices.subscribe(heard)
  stop()
  fromAnotherWindow(storage, { theme: 'mono' })
  expect(heard).not.toHaveBeenCalled()
  expect(choices.get().theme).toBe('hermes')
})
