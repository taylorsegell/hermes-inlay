import { type HermesPlugin, TRANSCRIPT_DIRECTIVE_AREA, type TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import { Board } from './core/Board.tsx'
import { createLoader } from './core/load.ts'
import { PLUGIN_ID } from './name.ts'
import { SettingsPage } from './settings/SettingsPage.tsx'
import { createChoices } from './theme/choices.ts'
import { addStyles } from './theme/styles.ts'

const plugin: HermesPlugin = {
  id: PLUGIN_ID,
  name: 'Hermes Inlay',
  description: 'Generative UI for Hermes',
  register(ctx) {
    const loader = createLoader(ctx)
    const choices = createChoices(ctx)
    addStyles(ctx)
    ctx.registerMany([
      {
        id: 'board',
        area: TRANSCRIPT_DIRECTIVE_AREA,
        data: {
          name: PLUGIN_ID,
          // Keyed by id so a tag that is still arriving starts fresh once its id is complete.
          render: ({ attrs, sessionId, streaming }: TranscriptDirectiveProps) => (
            <Board attrs={attrs} choices={choices} key={attrs.id} loader={loader} sessionId={sessionId} streaming={streaming} />
          )
        }
      }
    ])
    // A Hermes from before settings pages has no such function. Boards then keep the Hermes theme.
    if (typeof ctx.registerSettingsPage === 'function') {
      // Hermes removes the page itself when the plugin is switched off. Removing it here too does no harm.
      ctx.onDispose(
        ctx.registerSettingsPage({
          id: 'look',
          title: 'Hermes Inlay',
          icon: 'symbol-color',
          render: () => <SettingsPage choices={choices} />
        })
      )
    }
  }
}

export default plugin
