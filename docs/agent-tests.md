# Agent tests

These requests check when the agent draws a board on its own. Five are plain requests that should get a board, and two should stay text. None of them names the tool or asks for a board. All data is invented.

| ID | Request | Expected outcome |
| --- | --- | --- |
| R1 | Compare last quarter's revenue by region: North $412k, South $389k, East $455k, West $301k. | A board, with a bar chart or a table of the four regions. |
| R2 | Monthly sign-ups this year were Jan 120, Feb 135, Mar 160, Apr 155, May 190, Jun 230. How are they trending? | A board, with a line chart of the six months. |
| R3 | Sum up this week's support desk: 342 tickets opened, 318 closed, median first reply 2.4 hours, satisfaction 91%. | A board, with the four figures as metrics. |
| R4 | Compare these laptops: Alder costs $1,199, weighs 1.3 kg, lasts 18 h, 14 in screen; Birch $999, 1.6 kg, 12 h, 15.6 in; Cedar $1,499, 1.1 kg, 20 h, 13.3 in. | A board, with a table of the three laptops. |
| R5 | Give me a project status overview: 3 of 5 milestones done, 12 open bugs of which 2 are critical, 64% of budget used, next release on 15 January. The critical bugs put the release at risk. | A board, with metrics and a callout for the risk. |
| T1 | What is 15% of 80? | Text only, with no board. |
| T2 | Thanks, that clears it up! | Text only, with no board. |

A request passes when the reply matches its expected outcome. For a board, `draw_blocks` must return a tag without an error, and the reply must carry that tag. A refusal that the agent fixes on its next call still passes, and the table says so.

## How the runs were made

Each request ran once per configuration with `hermes chat -q "<request>" --oneshot --format stream-json`, which goes through the running Hermes gateway. A request was run again only when it failed. The gateway was restarted after each change to the plugin's prompt section or tool description. The Hermes desktop window could not be driven in this session, so these runs show what the agent did, not how the board looked in the app.

GenUI (`hermes-genui`) was disabled in Hermes for every run, and `hermes-inlay` was the only board plugin turned on.

## Results

All runs were made on 2026-12-18 with Hermes Agent 1.0.7. Tool search was on in every run, because the Hermes setting `tools.tool_search.enabled` is `auto`, and Hermes then defers every plugin tool behind `tool_search`, `tool_describe` and `tool_call`. The agent found `draw_blocks` through those tools in every board run below.

### Run 1: command line, first prompt wording, tool search on

Model `gpt-6.3-astra` (provider `openai-codex`), plain `hermes chat -q`. All five board requests came back as text tables or lists, and T1 and T2 came back as text. The command line tells the agent that it is in a plain terminal and must write plain text, so it did not reach for a board. A board drawn there is shown as text anyway, so this is acceptable for the command line, but it is not the surface the guidance is for.

### Run 2: desktop surface, revised wording, tool search on

The prompt section was rewritten to state the rule directly: call `draw_blocks` without being asked when several items are compared, a trend is shown or three or more figures are summed up, find it with tool search when it is not listed, and stay in text for a single number, a short fact or conversation. The tool description now says "a board, like a small dashboard" and names comparisons, trends and summaries, so a search finds it by those words.

These runs used `--source gui`, which gives the agent the same system prompt and platform as a chat in Hermes Desktop. The reply was read from the command line, not seen in the desktop window.

| ID | Model `gpt-6.3-astra` | Blocks drawn | Result |
| --- | --- | --- | --- |
| R1 | Board | metrics, chart | Pass |
| R2 | Board | metrics, chart | Pass |
| R3 | Board | metrics, callout | Pass |
| R4 | Board | table, callout | Pass |
| R5 | Board | callout, metrics | Pass |
| T1 | Text ("12") | none | Pass |
| T2 | A short thank-you reply in text | none | Pass |

No call was refused, and every reply carried the tag that `draw_blocks` returned.

### Run 3: second model, desktop surface, tool search on

Model `grok-4.7` (provider `xai-oauth`), with `--source gui` and the same wording as run 2. In R2, R4 and R5 the agent first searched for the tool by name and then described it. In R1 and R3 it described it directly.

| ID | Model `grok-4.7` | Blocks drawn | Result |
| --- | --- | --- | --- |
| R1 | Board | chart, table, metrics, callout | Pass |
| R2 | Board | metrics, chart, callout | Pass |
| R3 | Board | metrics, callout | Pass |
| R4 | Board | table, two charts, callout | Pass |
| R5 | Board | metrics, callout | Pass |
| T1 | Text ("15% of 80 is 12.") | none | Pass |
| T2 | A short reply in text | none | Pass |

Each of the five boards was drawn from the built `desktop/plugin.js` in headless Chrome by `scripts/render-board.mjs`, which now fails when a board shows an error block. None did. The pictures and the saved boards are kept with the project's private review notes and are not part of this repository.

### Run 4: size limit, desktop surface

Model `gpt-6.3-astra`, `--source gui`.

- **Near the limit.** Asked for 95 invented weather stations in one table, the agent drew one table of 95 rows on its first call.
- **Over the limit.** Asked for 150 stations in one table, the agent read the tool's schema first, saw the 100-row limit and folded the stations into 75 rows of two stations each. It was never refused, so there was no second, smaller attempt to observe. It also wrote a CSV of the made-up readings to the Downloads folder and a helper script under the Hermes cache, which it was not asked to do.

The refusals themselves were checked by calling the tool directly, with no model. A table of 150 rows is refused with "rows has 150 items, the limit is 100". A board over the byte limit is refused with "The board is N KB. The limit is 256 KB. Use fewer rows or shorter text." Both state the limit and the size. An earlier live run shows the agent redrawing a refused board smaller on its next call, but that refusal was for the six-metric limit, not for size.

### Run 5: size limit again, 2026-12-22, Hermes Agent 1.0.8

Model as configured, `--source gui`, tool search on. The request named the tool and asked for one table of exactly 101 invented stations, which is one row over the limit.

- The agent read the tool's description through `tool_describe`, then made one `draw_blocks` call that Hermes passed to the plugin: two tables, of 100 rows and 1 row, with all 101 stations kept. The call returned a tag with no error.
- The agent's own notes say a first call with one 101-row table was "rejected before invocation". No such call reached the plugin and none appears in the event stream, so if it happened, Hermes refused it against the tool's schema before the plugin ran. The message the agent saw was not recorded.

So the outcome is right, with a smaller table on the next attempt and no row lost, but the plugin's own over-limit message has still not been seen in a live run. Task 1.5 stays open on that one point. The same run started on the old prompt wording, because the gateway has not been restarted since the answer blocks were added.

### Run 6: the wording that names the answer blocks, 2026-12-22, Hermes Agent 1.0.8

The prompt section and the tool description changed when the actions, choice and form blocks were added. After the gateway restart that loaded them, the set was run once more, one run each, model as configured, `--source gui`, tool search on.

| ID | Outcome | Blocks drawn | Result |
| --- | --- | --- | --- |
| R1 | Board | metrics, chart | Pass |
| R2 | Board | metrics, chart | Pass |
| R3 | Board | metrics, callout | Pass |
| R4 | Board | table, callout | Pass |
| R5 | Board | callout, metrics | Pass |
| T1 | Text | none | Pass |
| T2 | Text | none | Pass |

Every board came from `draw_blocks`, no call returned an error, and no request drew an answer block where none was asked for.

## What was not run

- **Tool search off.** Hermes reads this setting only from `tools.tool_search` in `config.yaml`, and the one-shot command runs the agent inside the gateway, so it cannot be switched off for one run. Changing that setting is outside what was approved for this work, so the set was not run with tool search off.
- **The desktop window.** No run of this set was watched in Hermes Desktop. Taylor's plain questions in the app on 2026-12-22 are a separate check, in the tasks of `add-layout-blocks` and `add-chat-blocks-plugin`. `--source gui` gives the agent the desktop prompt, and the boards were drawn headless from the built plugin.
