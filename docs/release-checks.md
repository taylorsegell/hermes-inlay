# Release checks

These checks were run on 2026-12-18 before the first public release. Each line says whether it ran in the live Hermes app, through the Hermes command line, in the automated tests or not at all.

The Hermes desktop window could not be driven in this session, because control of it can only be approved at the computer and the app has no debugging port. Every check below that needs the window is marked as not tested.

On 2026-12-22 Taylor ran some of these by hand in the app on one board of metrics, a table and a chart: the board drew and drew again after a restart, the keyboard and reduced motion walk passed, switching the desktop half off and on passed, and the settings page changed the open board's theme. The section on switching the desktop half off and on has been rewritten from that report. Hermes Agent was 1.0.8 by then.

Later on 2026-12-22 Taylor worked through a 17-step sitting in the app (Hermes Agent 1.0.8, model GPT-6.3-astra). Each section below gives that result after the earlier one.

## Setup

- Hermes Agent 1.0.7 on macOS 27.0.1 (Apple silicon), with one profile and the plugin linked into `~/.hermes/plugins` from this checkout.
- The plugin was enabled and GenUI was disabled in the Hermes config.

## Keyboard and reduced motion (task 2.1)

| Check | Classic interface | Redesigned interface | Automated tests |
| --- | --- | --- | --- |
| Every focusable part of a board can be reached with Tab and shows a focus ring | Not tested | Not tested | Not covered as one pass over a whole board |
| A table's sort buttons work with Enter and Space | Not tested | Not tested | Passes (`src/blocks/table/Table.test.tsx`) |
| A wide table sits in a region the keyboard can reach and scroll | Not tested | Not tested | Passes (`src/blocks/table/Table.test.tsx`) |
| A chart reads its first point on focus and moves one point per arrow key | Not tested | Not tested | Passes (`src/blocks/chart/Chart.test.tsx`) |
| A chart's readout goes away when focus leaves | Not tested | Not tested | Passes (`src/blocks/chart/Chart.test.tsx`) |
| The last tab can be reached by keyboard and is scrolled into view | Not tested | Not tested | Passes in headless Chrome (`tests/layout-browser.test.ts`) |
| The settings page's choices work with the arrow keys | Not tested | Not tested | Passes (`tests/settings.test.tsx`, keyboard and screen reader) |
| With reduced motion on, nothing on a board moves | Not tested | Not tested | Not tested; the styles turn motion off under `prefers-reduced-motion: reduce` (`src/theme/base.css`) |

Checked by eye by Taylor in the Hermes app on 2026-12-22, in the interface Taylor uses: keyboard alone with reduced motion on passed on the table, the chart, tabs, the other layout blocks and the form. Tabs answer the arrow keys, Home and End, Tab moves into the panel, and nothing animates. The form was filled in and sent by keyboard alone. The other interface was not tried, by Taylor's choice, so the task stays open on that interface only.

## Text surfaces (task 2.2)

- **Command line, tested live.** `hermes chat -Q --oneshot` was asked for a board of three invented coffee shops and told to use `draw_blocks`. The reply came back in the board's text form, readable, with every value and no raw tag.
- **Command line again on 2026-12-22, Hermes Agent 1.0.8.** A one-shot request for a table of 101 stations came back as a tag from `draw_blocks` with no error, and the text form of the same board has no raw tag.
- **A second text surface, not tested live.** No messaging platform was used for this check, and the local API server needs a key that was not used either. A messaging platform would send a real message from Taylor's account, and the API server key is a credential, so neither was used on 2026-12-22 either. The conversion that a messaging surface such as Telegram gets is covered by the Python tests (`tests/python/test_plugin.py`, class `Text`), which pass.

## Switching the desktop half off and on (task 2.3)

Checked by eye by Taylor in the Hermes app on 2026-12-22, on a board of metrics, a table and a chart.

| Check | Result |
| --- | --- |
| With the desktop half off, the reply shows the tag as plain text | Seen. The reply showed the raw tag and no error board. |
| With the desktop half switched back on, the board returns | Seen. The same reply drew the board. |
| No styles remain while it is off | Reported as passing with the rest of the check, and covered by `tests/board.test.tsx`, which checks that the style element is removed. |
| No settings page remains while it is off | Seen at the desktop sitting later the same day. The settings page was gone while the desktop half was off. |

Every part of the check has now been seen in the app, and the task is closed.

## Old GenUI boards (task 2.4)

Checked by eye by Taylor in the Hermes app on 2026-12-22: an old chat that holds a GenUI board tag opened with no error board from this plugin. The code agrees. The desktop half registers only the `hermes-inlay` tag (`tests/board.test.tsx`), so a GenUI `::blocks` tag never reaches this plugin. The Python half leaves a `::blocks` tag alone on every surface (`tests/python/test_plugin.py`, `test_a_board_tag_from_the_genui_plugin_is_left_alone`), so it never turns one into an error message.

## Other surfaces and systems (tasks 2.5 and 2.6)

The Webapp, a remote Hermes server, a second profile and every operating system other than macOS were not tested. The reasons are in `docs/known-limits.md`.

## Network (task 3.6)

Checked by eye by Taylor in the Hermes app on 2026-12-22 with developer tools open: the Network tab listed no request while a board was drawn and while it was answered. The code agrees. The build check (`scripts/check-bundle.mjs`) refuses any `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` or `sendBeacon` call in the built `desktop/plugin.js`, and the build passes, so the desktop half has no network call of its own. It reads a saved board through the plugin SDK from the local Hermes backend (`dashboard/plugin_api.py`). Since 2026-12-22 a click on an answer block also saves the answer through the same SDK call, to the same local backend, and sends the message through the Hermes composer, so it adds no network call of its own either. The Python half reads and writes only files in the plugin's data folder.
