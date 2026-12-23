// Stands in for `@hermes/plugin-sdk` in tests, where there is no Hermes.
import type { PluginContext, PluginHost, PluginSettingsPage } from '@hermes/plugin-sdk'
import type { ComponentProps } from 'react'

export const TRANSCRIPT_DIRECTIVE_AREA = 'transcript.directives'
export const Button = ({ size, variant, ...props }: ComponentProps<'button'> & { size?: string; variant?: string }) => (
  <button data-size={size} data-variant={variant} type="button" {...props} />
)
export const Skeleton = (props: ComponentProps<'div'>) => <div data-slot="skeleton" {...props} />

/** A Hermes that takes no message until a test says otherwise, so nothing is ever sent by accident. */
export const host: Required<PluginHost> & { composer: Required<NonNullable<PluginHost['composer']>> } = {
  request: async () => {
    throw new Error('Hermes gateway unavailable')
  },
  composer: { submit: () => false }
}

/**
 * A pretend `ctx` for tests. Storage is kept in memory as JSON, as Hermes keeps it, and the settings
 * pages a plugin adds are listed in `pages`. Pass `parts` to replace any member, such as `rest`.
 */
export function stubContext(parts: Partial<PluginContext> = {}) {
  const kept = new Map<string, string>()
  const pages: PluginSettingsPage[] = []
  const disposers: (() => void)[] = []
  const ctx: PluginContext = {
    registerMany: () => () => {},
    registerSettingsPage: page => {
      pages.push(page)
      return () => {
        if (pages.includes(page)) pages.splice(pages.indexOf(page), 1)
      }
    },
    storage: {
      get<T>(key: string, fallback: T): T {
        const raw = kept.get(key)
        if (raw === undefined) return fallback
        try {
          return JSON.parse(raw) as T
        } catch {
          return fallback
        }
      },
      set: (key, value) => void kept.set(key, JSON.stringify(value)),
      remove: key => void kept.delete(key)
    },
    onDispose: fn => void disposers.push(fn),
    rest: () => Promise.reject(new Error('no backend in this test')),
    ...parts
  }
  return { ctx, pages, stop: () => disposers.splice(0).forEach(fn => fn()) }
}
