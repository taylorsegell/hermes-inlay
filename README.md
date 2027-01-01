# Hermes Inlay

![Hermes Inlay in 45 seconds: one question to a Hermes agent, and the reply builds itself into a board in the chat with figures, a chart and tabs, then the same board runs through thirteen themes](docs/media/demo.gif)

[Install](#install) · [Try it](#try-it) · [What you get](#what-you-get) · [What a click sends](#what-a-click-sends) · [Make it yours](#make-it-yours) · [Privacy](#privacy)

[![Check](https://github.com/taylorsegell/hermes-inlay/actions/workflows/check.yml/badge.svg)](https://github.com/taylorsegell/hermes-inlay/actions/workflows/check.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

I have ADHD. When an agent answers me with a wall of text, I see the shape of it and my brain says nope, not reading all that. The answer might be great. I'll never know.

Hermes Inlay is a plugin for Hermes Desktop that lets the agent answer with a small board, drawn right in the chat, when that reads better than prose. You get figures, tables, charts and short forms. You ask the way you normally would and never name the plugin. On the command line or Telegram, and for new turns sent from the Hermes phone app, boards arrive as readable text. Boards previously requested from Desktop can still appear as a raw tag on the phone.

<a id="install"></a>

## Where do you start?

You need Hermes 1.1.0 or later. On Hermes 1.0.4 to 1.0.8, install version 0.1.0 instead, which has the same blocks:

```bash
hermes plugins install taylorsegell/hermes-inlay --ref 059eec7f643406200f4df383abd60f0c1c5a9a45 --enable
```

1. Install it. Hermes asks once before it adds the one Python package the plugin needs, `jsonschema`.

   ```bash
   hermes plugins install taylorsegell/hermes-inlay --enable
   ```

   Non-interactive (SSH, CI, a script): add `--yes-deps`, or the `jsonschema` question waits for an answer. The dim "Skipped Node deps — run `hermes plugins install` again to retry." line is harmless — `desktop/plugin.js` is committed prebuilt.

2. Restart the gateway, and after that the desktop app.

   ```bash
   hermes gateway restart
   ```

3. In the desktop app, open Settings, then Plugins, and switch Hermes Inlay on.

Step 3 is the one everybody misses. Hermes leaves the desktop half of a new plugin off until you switch it on, and `--enable` only covers the agent half. If a reply shows a line that starts with `::hermes-inlay` where the board should be, go back and flip that switch.

<a id="try-it"></a>

## Try this first

Ask for something you'd normally skim.

```text
Here is my week: Monday 212 orders, Tuesday 198, Wednesday 240,
Thursday 255, Friday 310, Saturday 402, Sunday 356.
Give me a dashboard of the week.
```

Those are sample numbers, so swap in your own. You should get a board with a few figures and a chart.

<a id="what-you-get"></a>

## What do you actually get?

| A dashboard from one messy sentence | A pick first, then the details |
| :-: | :-: |
| ![A Hermes chat in dark mode where the reply is a café dashboard with six figures, a bar chart of orders by day and a note about the weekend](docs/images/dashboard-dark.png) | ![A Hermes chat in dark mode where the agent recommends one of three phone plans in a sentence, then compares price, data and roaming in a table](docs/images/comparison-dark.png) |
| **Questions you answer with a click** | **Thirteen themes and your own color** |
| ![A board in dark mode with three buttons for a destination, a list of four activities with checkboxes and a short trip request form](docs/images/answer-dark.png) | ![The Hermes Inlay settings page in dark mode with thirteen themes, an accent color, spacing choices and a sample board](docs/images/settings-dark.png) |

The agent decides when a board helps and when plain text is fine. A board holds 1 to 12 blocks.

| Block | What it shows |
| --- | --- |
| Metrics, table, chart | Figures with a change marked good or bad, a sortable table, a line or bar chart |
| Text and callout | A short passage, or a note set apart from the rest |
| Section, columns, tabs | Containers that group other blocks, up to three deep |
| Actions, choice, form | The three blocks you can answer |

<details>
<summary>The limits of each block</summary>

| Block | Limit |
| --- | --- |
| Metrics | Up to six figures, each with a label and an optional change |
| Table | Up to eight columns and 100 rows |
| Chart | A line or bar chart with up to four series of 60 points |
| Columns | Blocks side by side, which stack on a narrow window |
| Actions | One to four buttons |
| Choice | Two to eight options, for one pick or several |
| Form | One to eight fields: text, number, select or checkbox |

A container counts every block inside it toward the 12. If a block is wrong, nothing is saved and the agent is told which block, field and rule, so its next try is corrected.

</details>

<a id="what-a-click-sends"></a>

## What does a click send?

One chat message in your name, to the chat the board is in. That's all. It shows in the chat like anything you typed, and the agent replies to it.

| Block | The message |
| --- | --- |
| Actions | The text the agent wrote for that button. It is the button's tooltip, so you can read it before you click. |
| Choice | The question, then a line that starts with `Answer:` and lists what you picked. |
| Form | The form's title, then one line for each field with its label and what you entered. A box is `yes` or `no`, and an empty field is `(left blank)`. |

A click can't run a tool, open a link or change a setting, and drawing or reloading a board never sends anything. Each block takes one answer, then locks and stays locked after a restart. If the message can't be sent, the saved answer is taken back and the block stays open.

<a id="make-it-yours"></a>

## Make it yours

Open Settings, then Plugins, then Hermes Inlay. Pick one of thirteen themes, an accent color, the spacing and a number format. Every open board in every chat follows your choice at once, and an accent too faint to read is refused.

Every theme has a light and a dark version and follows the app's mode. (I only use the dark ones. Don't tell the others.) The agent sends data and never the look, so a model decides what you see and you decide how it looks.

<a id="privacy"></a>

## Privacy

- The plugin sends nothing anywhere. The desktop half only talks to your local Hermes, and the build fails if the built file holds any other network call.
- Boards and answers are saved as JSON files under `<Hermes home>/plugin-data/agent-plugin-hermes-inlay-785b9f61/boards/`, the folder Hermes gives this plugin. Nothing deletes them: not a new chat, not switching the plugin off and not removing it. Delete that folder by hand if you want them gone.
- Your theme choices stay on this device.
- The agent's model provider sees the data the agent sends, as it does for any reply.
- Text in a board is shown as text, never as HTML.

## Where it stands

This is version 0.2.0. It draws the same boards as 0.1.0 and moves the agent half to the Python plugin SDK that Hermes 1.1.0 brought, which is why it needs 1.1.0. I checked every block by hand in the desktop app on Hermes 1.0.8 with version 0.1.0, on macOS on Apple silicon, and the automated checks run on every push against Hermes 1.1.0. I haven't tried Windows, Linux, the Webapp or a remote Hermes server, and the messaging surfaces are covered by tests only. Read the [known limits](docs/known-limits.md) before you rely on it.

To switch it off, on or remove it:

```bash
hermes plugins disable hermes-inlay
hermes plugins enable hermes-inlay
hermes plugins remove hermes-inlay
```

## If you want to build on it

[CONTRIBUTING.md](CONTRIBUTING.md) has the setup, where things are and how to add a block. Report a security problem privately, as [SECURITY.md](SECURITY.md) describes.

MIT, see [LICENSE](LICENSE). The twelve theme files in `themes/` are under the Apache License 2.0, and the notices are in `licenses/`.

If your eyes also glaze over around paragraph three, this one's for you.
