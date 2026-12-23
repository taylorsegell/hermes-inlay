import type { PluginContext } from '@hermes/plugin-sdk'
import callout from '../blocks/callout/callout.css'
import chart from '../blocks/chart/chart.css'
import columns from '../blocks/columns/columns.css'
import metrics from '../blocks/metrics/metrics.css'
import section from '../blocks/section/section.css'
import table from '../blocks/table/table.css'
import tabs from '../blocks/tabs/tabs.css'
import text from '../blocks/text/text.css'
import { PLUGIN_ID } from '../name.ts'
import settings from '../settings/settings.css'
import answer from './answer.css'
import base from './base.css'
import look from './look.css'
import { themeStyles } from './themes/index.ts'
import tokens from './tokens.css'

/** Adds the plugin's one style element, and removes it when the plugin is switched off or reloaded. */
export function addStyles(ctx: PluginContext): void {
  const style = document.createElement('style')
  style.dataset.plugin = PLUGIN_ID
  style.textContent = [tokens, themeStyles, base, metrics, table, chart, text, callout, section, columns, tabs, answer].join('\n')
  // The reader's adjustments and the settings page. Their place in the order does not matter.
  style.textContent += `\n${look}\n${settings}`
  document.head.append(style)
  ctx.onDispose(() => style.remove())
}
