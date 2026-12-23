// Types for the parts of `@hermes/plugin-sdk` this plugin uses. Hermes supplies the real module when the
// plugin runs. Adapted from NousResearch/hermes-official-plugins (MIT, see licenses/).
import type { ComponentProps, ReactNode } from 'react'

export interface PluginContribution {
  id: string
  area: string
  data?: unknown
}
/** A page under Settings, Plugins. */
export interface PluginSettingsSubpage {
  /** Unique within the page. */
  id: string
  title: string
  render: () => ReactNode
}
export interface PluginSettingsPage {
  /** Unique within the plugin. */
  id: string
  /** The label in the settings list. */
  title: string
  /** A Codicon name such as 'cloud'. */
  icon?: string
  /** Lower numbers come first. */
  order?: number
  render: () => ReactNode
  children?: PluginSettingsSubpage[]
}
/** Values kept for this plugin alone, stored as JSON on this computer. */
export interface PluginStorage {
  get<T>(key: string, fallback: T): T
  set(key: string, value: unknown): void
  remove(key: string): void
}
export interface PluginContext {
  registerMany: (contributions: PluginContribution[]) => () => void
  /** Adds this plugin's page to Settings, Plugins. The returned function removes it. An older Hermes lacks it. */
  registerSettingsPage?: (page: PluginSettingsPage) => () => void
  storage: PluginStorage
  onDispose: (fn: () => void) => void
  /** Calls this plugin's own backend, /api/plugins/<id>/<path>. */
  rest: <T>(path: string, options?: { method?: string; body?: unknown; timeoutMs?: number }) => Promise<T>
}
export interface HermesPlugin {
  id: string
  name: string
  description?: string
  register: (ctx: PluginContext) => void
}
export interface TranscriptDirectiveProps {
  attrs: Readonly<Record<string, string>>
  source: string
  streaming: boolean
  sessionId: null | string
}

export const TRANSCRIPT_DIRECTIVE_AREA: string
export function Button(
  props: ComponentProps<'button'> & { size?: 'default' | 'sm'; variant?: 'default' | 'ghost' | 'outline' }
): ReactNode
export function Skeleton(props: ComponentProps<'div'>): ReactNode

/**
 * The doors into the app that a board's answer uses. An older Hermes may lack `host` or parts of it, so
 * src/core/answer.tsx reads it through the module and checks each part before calling it.
 */
export interface PluginHost {
  /** A call to the Hermes gateway. `prompt.submit` sends a message to a chat. */
  request?: <T>(method: string, params?: Record<string, unknown>, timeoutMs?: number) => Promise<T>
  composer?: {
    /** Sends the text as if the reader typed it and pressed Enter. False when no composer for that chat is on screen. */
    submit?: (sessionId: null | string, text: string) => boolean
  }
}
export const host: PluginHost | undefined
