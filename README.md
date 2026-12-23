# Hermes Inlay

Hermes Inlay is a plugin for Hermes Desktop that draws small boards inside chat replies. When a reply is clearer as numbers, a table or a chart, the agent sends the data and the plugin draws it in the Hermes theme, or in one of the plugin's own themes. On surfaces that cannot draw, such as the command line or Telegram, the same reply arrives as readable text.

![A board with metrics, a table and a chart](docs/images/board-light.png)

A board can also ask you something, with buttons, a list of choices or a short form. A click only ever sends a message you can see in the chat. See [what a click sends](#what-a-click-sends) and the [known limits](docs/known-limits.md).

![A board that asks with buttons, a list of choices and a form](docs/images/answer-light.png)

## Install

You need Hermes 1.0.4 or later.

```bash
hermes plugins install taylorsegell/hermes-inlay --enable
```

Hermes asks once before it installs the one Python package the plugin needs, `jsonschema`. Restart the gateway and then the desktop app so both halves load:

```bash
hermes gateway restart
```

Then switch the desktop half on. In the desktop app, open Settings, then Plugins, find Hermes Inlay and switch it on. Hermes leaves the desktop half of a new plugin off until you do this, and `--enable` only covers the agent half. While it is off, a reply shows a line of text that starts with `::hermes-inlay` where the board should be. Boards already in a chat draw as soon as it is on, with no need to ask again.

To check it is there, or to switch it off, on or remove it:

```bash
hermes plugins list
hermes plugins disable hermes-inlay
hermes plugins enable hermes-inlay
hermes plugins remove hermes-inlay
```

## Use

Ask for something that reads better as a picture, such as "show this month's sign-ups by week as a chart" or "compare these three plans in a table". The agent decides when to draw a board and when to answer in text. You do not need to name the plugin.

## Blocks

A board holds 1 to 12 blocks. Containers count every block inside them, and they can sit up to three deep.

| Block | What it shows |
| --- | --- |
| Metrics | Up to six figures, each with a label and an optional change marked as good or bad news |
| Table | Up to eight columns and 100 rows |
| Chart | A line or bar chart with up to four series of 60 points |
| Text | A short passage of plain text |
| Callout | A note, good news, a risk or a problem, set apart from the rest |
| Section | A titled group of blocks |
| Columns | Blocks side by side, which stack on a narrow window |
| Tabs | Blocks split across tabs |
| Actions | One to four buttons that answer a question with one click |
| Choice | A question with two to eight options, for one pick or several, and a send button |
| Form | One to eight fields (text, number, select or checkbox) and a send button |

If a block is wrong, nothing is saved and the agent is told which block, field and rule, so its next try is corrected.

## What a click sends

Three blocks take an answer: actions, choice and form. When you answer one, the plugin sends a single chat message in your name, to the chat the board is in. The message shows in the chat like one you typed, and the agent replies to it.

| Block | The message |
| --- | --- |
| Actions | The text the agent wrote for that button. It is the button's tooltip, so you can read it before you click. |
| Choice | The question, then a line that starts with `Answer:` and lists what you picked. |
| Form | The form's title, then one line for each field with its label and what you entered. A box is `yes` or `no`, and an empty field is `(left blank)`. |

A click does nothing else. It cannot run a tool, open a link or change a setting, and drawing or reloading a board never sends anything. Each block can be answered once. The answer is saved first, the block then locks and shows what was sent, and it stays locked after a restart. If the message cannot be sent, the saved answer is taken back, the block says so and stays open, and nothing is sent.

![The settings page](docs/images/settings-light.png)

## Themes and settings

Hermes Inlay has its own settings page under Settings, then Plugins, then Hermes Inlay. The page shows a sample board that changes as soon as a choice is made, and every open board in every chat follows the same choices at once. The plugin was checked on Hermes 1.0.7 and 1.0.8.

The page offers thirteen themes. Each has a light and a dark version, and a board follows the app's light or dark mode.

| Theme | What it looks like |
| --- | --- |
| Hermes | Follows the Hermes app theme. This is the default. |
| Ocean Breeze | Fresh green on white or slate |
| Lavender | Soft purple with small corners |
| Claymorphism | Rounded, with soft deep shadows |
| Dark Matter | Monospaced, with burnt orange |
| Graphite | Neutral greys and no color |
| Solar Dusk | Warm cream and amber |
| Sage Garden | Muted sage green, calm and quiet |
| Mono | Monospaced, square and grey |
| Northern Lights | Aurora green on white or grey |
| Classic Corporate | Business blue, wide round corners |
| Mono Bold | Black and white, full contrast |
| Deep Tech | Deep green on white or near-black |

The page also has an accent color, which is refused if it would be too faint to read on the board, a spacing choice of compact, regular or roomy, a number format and a reset button.

The theme files are in `themes/`. `npm run themes` turns them into `src/theme/themes/`, and `docs/theme-adjustments.md` lists every color whose lightness was changed so that text stays readable.

## Data

- **Boards.** Each board is saved as one JSON file under `<Hermes home>/plugin-data/hermes-inlay/boards/`, for the profile that drew it. A board is at most 256 KB. Boards are not deleted by the plugin, so a chat can show its boards again later. Removing the plugin does not delete them; delete that folder by hand if you want them gone.
- **Answers.** When you answer a block, the answer is saved beside its board as one small JSON file, so the block stays locked after a restart. It holds the message that was sent and what you picked or typed.
- **Settings.** Your look choices are stored in the plugin's own Hermes storage under the key `look`. They last across restarts and stay on this device.
- **Network.** The plugin itself sends nothing anywhere. The desktop half asks the local Hermes backend for a saved board and saves your answers there, and the build check refuses any other network call in the built file. The agent's model provider sees the data the agent sends, as it does for any reply.
- **What the agent cannot do.** It cannot set a theme, a color or a style, and both checks refuse a board that tries. Text in a board is shown as text, never as HTML.

## Known limits

Read [docs/known-limits.md](docs/known-limits.md) before you rely on the plugin. In short, the blocks you answer have not yet been tried by hand in every Hermes surface, old GenUI boards are left alone, and the plugin was tested on macOS through the command line and automated tests, not by hand in every Hermes surface.

## Development

You need Node 22 or later and a Hermes 1.0.4 or later checkout. Set `HERMES_SOURCE` if yours is not at `~/.local/share/hermes-agent`.

```bash
npm install --ignore-scripts
npm run check
```

`npm run check` runs the type check, both test suites, the build, the check that Hermes will accept the built file, the theme and style checks, and the contrast check. The Python tests use Hermes's own Python and a temporary Hermes home, so they never touch your real one.

### Where things are

| Path | What it holds |
| --- | --- |
| `src/blocks/<type>/` | One block: its fields, rules, sample, drawing and styles |
| `src/theme/tokens.css` | Every color, size and space, based on the Hermes theme |
| `src/core/` | Loading, checking, sending an answer, and the shared loading, empty and error states |
| `board/` | The Python half: check, storage, text version and the tool |
| `schema/blocks.json` | Written from `src/blocks` by the build. Do not edit it by hand |
| `fixtures/boards.json` | Example boards that both languages must judge the same way |
| `fixtures/interactive/` | The same for the blocks a reader answers |
| `fixtures/nested/` | The same for boards with blocks inside blocks, and the schema those tests use |
| `desktop/plugin.js` | The built file Hermes loads. It is committed because installing does not run a build |

### Add a block

1. Create `src/blocks/<type>/` with `schema.ts`, the drawing, its styles and `index.ts`.
2. Add it to `src/core/registry.ts` and its styles to `src/theme/styles.ts`.
3. Add `board/blocks/<type>.py` with the rules a schema cannot express and the text version.
4. Add good and bad examples to `fixtures/boards.json`, then run `npm run check`.

### Blocks inside blocks

A block can be a container that holds other blocks. Section, columns and tabs are containers.

- A container's definition lists its slots, the fields that each hold a list of whole blocks. A slot is a path such as `children`, or `tabs[].blocks` for one list per tab. Declare the field with `blockList()` from `src/core/slots.ts`.
- Any block can be a child. A child needs no change to be nested.
- Containers can sit inside one another up to three deep. The limit of 12 blocks counts every block at every level.
- A problem inside a container names the top-level block and then the path to the field, such as block 2, `children[0].metrics[1].value`.
- A child that is invalid or fails to draw shows its own error. Its container and the blocks beside it still draw.
- The container's drawing gets a `slot` function and calls it with a slot's path, such as `slot('children')`, to get those children drawn.
- In text, a container is its title followed by the text of every child in order.
- The Python half reads the slots from `schema/blocks.json`, so a container's Python file only needs its `rules`.

## License

MIT. See `LICENSE`. The twelve theme files in `themes/` are under the Apache License 2.0; see `licenses/themes-Apache-2.0.txt`. Notices for adapted and bundled code are in `licenses/`.
