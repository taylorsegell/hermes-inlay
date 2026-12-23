import type { PluginContext } from '@hermes/plugin-sdk'
import { THEMES, type ThemeId } from './themes.ts'

export const SPACINGS = ['compact', 'regular', 'roomy'] as const
/** How numbers are grouped: by the app's language, or as 1,234.5, 1.234,5 or 1 234,5. */
export const NUMBER_STYLES = ['auto', 'comma-dot', 'dot-comma', 'space-comma'] as const

/** How the reader wants boards to look. The agent never sets any of this. */
export interface Choices {
  theme: ThemeId
  /** A color such as #3b6fd4 in place of the theme's accent, or null to keep the theme's own. */
  accent: string | null
  spacing: (typeof SPACINGS)[number]
  numbers: (typeof NUMBER_STYLES)[number]
}

export const DEFAULTS: Choices = Object.freeze({ theme: 'hermes', accent: null, spacing: 'regular', numbers: 'auto' })

const KEY = 'look'

const oneOf = <T extends string>(list: readonly T[], value: unknown, fallback: T): T =>
  list.includes(value as T) ? (value as T) : fallback

/** Saved data as choices. Each value that is missing or not recognized falls back to its default on its own. */
export function readChoices(saved: unknown): Choices {
  const found = typeof saved === 'object' && saved !== null ? (saved as Record<string, unknown>) : {}
  return {
    theme: oneOf(THEMES, found.theme, DEFAULTS.theme),
    accent: typeof found.accent === 'string' && /^#[0-9a-f]{6}$/i.test(found.accent) ? found.accent.toLowerCase() : null,
    spacing: oneOf(SPACINGS, found.spacing, DEFAULTS.spacing),
    numbers: oneOf(NUMBER_STYLES, found.numbers, DEFAULTS.numbers)
  }
}

const same = (a: Choices, b: Choices) => a.theme === b.theme && a.accent === b.accent && a.spacing === b.spacing && a.numbers === b.numbers

/**
 * The reader's choices, kept in the plugin's own storage on this device. Every board subscribes, so a
 * change on the settings page, or in another window, reaches boards that are already on screen.
 */
export function createChoices(ctx: PluginContext) {
  const listeners = new Set<() => void>()
  // An older Hermes has no plugin storage. Choices then last until the app is closed.
  const saved = (): unknown => {
    try {
      return ctx.storage.get<unknown>(KEY, null)
    } catch {
      return null
    }
  }
  let current = readChoices(saved())

  const replace = (next: Choices) => {
    if (same(next, current)) return
    current = next
    listeners.forEach(listener => listener())
  }

  // Hermes keeps plugin storage in the window's local storage, which tells every other window of a change.
  const onStorage = () => replace(readChoices(saved()))
  window.addEventListener('storage', onStorage)
  ctx.onDispose(() => {
    window.removeEventListener('storage', onStorage)
    listeners.clear()
  })

  return {
    /** The same object until a choice changes. */
    get: () => current,
    set(change: Partial<Choices>) {
      const next = readChoices({ ...current, ...change })
      try {
        ctx.storage.set(KEY, next)
      } catch {}
      replace(next)
    },
    reset() {
      try {
        ctx.storage.remove(KEY)
      } catch {}
      replace({ ...DEFAULTS })
    },
    /** Calls `listener` after every change. The returned function stops it. */
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    }
  }
}
export type ChoiceStore = ReturnType<typeof createChoices>
