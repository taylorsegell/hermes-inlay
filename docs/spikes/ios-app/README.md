# Spike: boards in the official Hermes iOS app

This is the write-up for [issue #1](https://github.com/taylorsegell/hermes-inlay/issues/1). It began as discovery. The branch now also holds a candidate for the smallest useful change (path D below). The candidate is not merged and not released.

Checked on 2026-12-24 against Hermes Agent v1.1.0 (the latest stable release, tagged 2026-12-23) and Hermes Inlay 0.1.0.

## The short answer

A board cannot be drawn in the iOS app today, and this plugin cannot make it draw. The app's source is not public, it has no documented way to load a plugin's renderer, and Hermes treats a chat from the phone as a Hermes Desktop chat. So the reply that is saved holds only the board's tag, and that is all a phone has to show.

What the plugin can do alone is small and safe: notice that a turn came from the phone and save the board's text version for that turn, the way it already does for Telegram. That fixes a new request made on the phone. It does not fix a board made in Hermes Desktop and opened on the phone later. That half needs a change in Hermes or in the app.

Part A of the [manual test](manual-test.md) was run on a real iPhone on 2026-12-24 with Hermes Inlay 0.1.0. A board made in Hermes Desktop and a board asked for from the phone both showed in the iOS app as the raw `::hermes-inlay{…}` line. Part B was run the same day in a throwaway agent with the candidate at commit `cc30e5b`. A board asked for from the phone arrived as readable text, with the two actions as a numbered list. A board asked for from Hermes Desktop in the same chat was drawn in Desktop and showed as the raw line on the phone. The phone-made reply was text in Hermes Desktop too. A test plugin logged the turns as `{'kind': 'desktop', 'name': 'hermes-desktop'}` and `{'kind': 'mobile', 'name': 'hermes-mobile-ios', 'version': '1.0.0'}`, both on the `desktop` surface. The gateway was Hermes Agent 1.0.8 and was not restarted. What the app shows while a reply arrives and a typed answer from the phone were not recorded.

## The candidate on this branch

The plugin now asks Hermes which client sent each turn, and a turn sent from the phone app is saved with the board's text. The change is in `board/text.py` and `__init__.py`, with tests in `tests/python/test_mobile.py`.

- It reads `ctx.turn_client()`, the documented call ([plugins guide](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/apps/docs/content/en/user-guide/features/plugins.md), listed in the [public API](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/apps/docs/content/en/developer-guide/plugins/public-api.md)). The `ctx` form is used because the module-level form always answers `None` when Hermes runs a plugin in its own process (`plugins.isolation: host`).
- The label is a hint about formatting and nothing more. It picks between a board and its text. No check is skipped and nothing is granted because of it, which is what the Hermes guide asks of any plugin that reads it.
- Only a label whose kind is exactly `mobile` changes anything. A desktop turn, a turn with no label, a label of an unknown kind, a Hermes without the call and a call that fails all keep the tag, as 0.1.0 does.
- Hermes is asked only when a reply holds a board tag on a surface that draws, so Telegram, the command line and replies without a board cost nothing extra.
- The board is saved as before, whichever form the reply takes. What the agent is told does not depend on the client, because the system prompt is written once for a chat and the phone and Hermes Desktop can take turns in it.

The limit is the one finding 8 describes. A reply is saved once, so a board asked for on the phone is text in Hermes Desktop too, and a board asked for in Hermes Desktop is still a raw tag on the phone.

## How each finding is marked

- **Verified** means read in the Hermes source at the `v1.1.0` tag, or produced by running [`tests/spikes/trace-mobile-routes.sh`](../../../tests/spikes/trace-mobile-routes.sh) against that source.
- **Reported** means other people wrote it down in public and nobody on this project has seen it.
- **Inferred** means it follows from verified facts but was not observed.
- **Unknown** means there is no evidence either way.

## How a reply reaches a phone

| # | Finding | Mark | Source |
| --- | --- | --- | --- |
| 1 | The app published by Nous Research is "Hermes Agent by Nous Research" on the App Store. It needs iOS 26.0 or later and connects to the same gateway as Hermes Desktop, over Tailscale Serve or Cloudflare Tunnel with a Nous Portal sign-in. | Verified | [mobile guide](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/apps/docs/content/en/user-guide/mobile.md) |
| 2 | The app's source is not in `NousResearch/hermes-agent` (its `apps/` holds only `bootstrap-installer`, `desktop`, `docs` and `shared`), and no public Nous Research repository holds it. | Verified on 2026-12-24 | repository listing |
| 3 | The only public server-side piece for the app is the `hermes-mobile-app-connector` plugin. It handles push notifications and device access (Calendar, Reminders, Health and the like). It has nothing for drawing. | Verified | [plugin](https://github.com/NousResearch/hermes-official-plugins/tree/main/hermes-mobile-app-connector) |
| 4 | A plugin's desktop half is a JavaScript file that registers a renderer for a `::name{…}` tag in the `transcript.directives` area of the Desktop plugin SDK. That SDK is documented for Hermes Desktop only. | Verified | [SDK guide](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/apps/docs/content/en/developer-guide/desktop-plugin-sdk.md) |
| 5 | The iOS app does not load plugin renderers. A reply with a plugin's tag shows the raw tag as text. | Seen on an iPhone on 2026-12-24 for this plugin. Reported for Android and another plugin | [hermes-agent#171267](https://github.com/NousResearch/hermes-agent/issues/171267) |
| 6 | Hermes creates a phone chat as a Desktop chat. The label shipped mobile clients send (`webui`) is an alias of `gui`, and `gui` runs on the `desktop` surface. | Verified | [`gateway/session_policy.py`](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/gateway/session_policy.py#L115-L119), trace |
| 7 | Because of 6, this plugin tells the agent it can draw in a phone chat and leaves the tag in the reply. | Verified, and seen on an iPhone on 2026-12-24 | trace (`phone_turn_0.1.0`), manual part A |
| 8 | A reply is rewritten once, by the `transform_llm_output` hook, before it is first saved. The saved text is what every client gets when the chat is opened again. There is no second rewrite for the client that is reading. | Verified | [`agent/turn_finalizer.py`](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/agent/turn_finalizer.py#L536-L574) |
| 9 | Hermes knows `mobile` as a kind of client, and a plugin can ask which client sent the running turn with `turn_client()`. It is a label the client chose, so nothing may be granted on it. | Verified | [`gateway/session_client.py`](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/gateway/session_client.py#L20), [`hermes_cli/plugin_session.py`](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/hermes_cli/plugin_session.py#L44) |
| 10 | The iPhone app announces itself as `hermes-mobile-ios` with kind `mobile`. | Reported | [hermes-genui#141](https://github.com/sagarmainkar/hermes-genui/pull/141) |
| 11 | The board's data is not in the chat. It is a file on the machine that runs the agent, served at `/api/plugins/hermes-inlay/boards/<id>` behind the gateway's own sign-in. | Verified | `dashboard/plugin_api.py` |
| 12 | The app could read that address, since it already calls the mobile connector's routes the same way. | Inferred | connector README |
| 13 | The app draws Hermes's own `::preview{file=…}` HTML widgets on Android but not on iOS, where only a file chip shows. On Android the widget's send bridge reports success and sends nothing. | Reported, both open | [#158818](https://github.com/NousResearch/hermes-agent/issues/158818), [#171196](https://github.com/NousResearch/hermes-agent/issues/171196) |
| 14 | Whether the iOS app shows the text of a plugin card (`ctx.post_card`) is not written down. The docs list Desktop, the terminal, the web chat and messaging platforms, and leave the mobile app out. | Unknown | [plugins guide](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/apps/docs/content/en/user-guide/features/plugins.md) |
| 15 | What the iOS app shows while a reply is still streaming, before the saved version replaces it. | Unknown | needs the manual test |

## The two routes

The trace calls the functions Hermes uses to pick a surface, stamp a turn with its client and rewrite a reply before saving, with this plugin's hook and a made-up board (two metrics, a three-row table, a bar chart and a two-button question). Its output is in [trace-hermes-1.1.0.json](trace-hermes-1.1.0.json). The same script gives the same result on Hermes 1.0.8.

The trace shows what the gateway saves. It does not show what the app draws.

| Route | What is saved | Data | Text version | Chart | Answer blocks |
| --- | --- | --- | --- | --- | --- |
| Made in Hermes Desktop, opened on the phone | The tag only | Not in the reply | None | None | None |
| Asked from the phone, plugin as released | The tag only | Not in the reply | None | None | None |
| Asked from the phone, with the text version for phone turns (not built) | The board as text | Every value | Yes | The values as lines, no drawing | The question and numbered choices. The reader types the answer. |
| Asked from Telegram, plugin as released (for comparison) | The board as text | Every value | Yes | The values as lines, no drawing | Same as above |

Two things follow from the third row. A reply saved as text stays text, so the same chat opened in Hermes Desktop later shows text there too, not a board. And the message a button would have sent is not in the text, so the reader's typed answer is whatever they write.

## The ways forward

| | A. Something the app already draws | B. A shared renderer or protocol | C. A request to Nous Research | D. Text version for phone turns |
| --- | --- | --- | --- | --- |
| What it is | Write each board as a `::preview` HTML file, or as a picture sent with `MEDIA:` | The app draws boards itself from the saved JSON, or opens a board page the plugin serves in a sandboxed view | Let a plugin give display text for its tag, shown by any client that has no renderer for it | Treat a turn whose client says `mobile` like Telegram |
| Feasible now | No on iOS (finding 13). A picture needs a browser on the server to draw it. | No. Nothing public in the app accepts either. | Not ours to build | Yes |
| Who owns it | This plugin | Nous Research, for the app | Nous Research | This plugin |
| Needs from Hermes | `::preview` on iOS, and a working send bridge | An extension point in the app | The change itself | `turn_client()`, present in 1.0.8 and 1.1.0 |
| Security | Poor fit. Boards are checked JSON today, with no HTML written by the agent. A preview file would end that. | Depends on the app's sandbox, which is not public | Good. Text only, no code | Good. The label only picks a format and grants nothing |
| Effort | Large, and against the plugin's design | Unknown | Small for us (the request), unknown for them | Small: one hook change and tests |
| One normal message per answer | Not possible today. The Android bridge drops the send (#171196). | Would need the app to send through its own composer | The reader types it, so yes | The reader types it, so yes |
| Fixes Desktop-made boards on the phone | Only for new replies | Yes | Yes | No |

Path A is ruled out. It breaks the rule that the agent never writes HTML for a board, it does not work on iOS, and its answer route is broken on Android.

Path B is the real answer in the long run and is not ours to build. `schema/blocks.json` already describes every block as plain JSON, so a renderer in the app would not need this plugin's JavaScript.

## Recommendation

1. Run the manual test on a real iPhone. Path D rests on findings 5 and 10, which are reported and not seen.
2. If the test agrees, merge the candidate for path D. If the phone's turns carry no `mobile` label, the candidate changes nothing and is harmless, and path D needs another signal.
3. Ask Nous Research for path C, on the request that is already open (hermes-agent#171267). A draft is in [upstream-request-draft.md](upstream-request-draft.md). It has not been sent.

### The smallest version worth building (path D), now the candidate

- In the `transform_llm_output` hook, read `turn_client()`. When its kind is `mobile`, turn the tag into the board's text, as for Telegram.
- Read it defensively. An older Hermes without `turn_client()`, or a turn with no label, behaves exactly as today.
- Keep saving the board, so nothing is lost on the agent's side.
- Add tests for a phone turn, a desktop turn, a turn with no label and a Hermes without the function.
- Say plainly in the README and the known limits that boards are text on the phone, that a board made in Hermes Desktop still shows its tag there, and that the phone was checked by hand on a named date.

### Left out on purpose

- Drawing boards, charts or controls in the app.
- Tap-to-answer on the phone. The reader types the answer.
- Any fix for a reply that was saved with a tag before the change.
- HTML previews, pictures of boards, and anything that reaches into the app.
- Android, until someone checks it by hand.
- The Webapp and a remote server, which are still untested (see `docs/known-limits.md`).

## Test matrix

Rows 1 to 3 can be repeated by anyone with a Hermes checkout:

```bash
HERMES_SOURCE=/path/to/hermes-agent sh tests/spikes/trace-mobile-routes.sh
```

| # | Check | How | Result on v1.1.0 |
| --- | --- | --- | --- |
| 1 | A chat created with the label mobile clients send runs on the `desktop` surface | trace, `surface.webui` | Pass: `desktop` |
| 2 | A phone turn saves the raw tag with the plugin as released | trace, `phone_turn_0.1.0` | Pass: tag saved, nothing rewritten |
| 3 | With the candidate, a phone turn is saved as text with every value, and a desktop turn and a turn with no label keep the tag | trace, `phone_turn_candidate`, `desktop_turn_candidate`, `unlabelled_turn_candidate` | Pass |
| 4 | The plugin's Python tests pass on Hermes v1.1.0 and 1.0.8 | `HERMES_SOURCE=… npm run test:python` | Pass: 121 tests |
| 4a | Phone and desktop turns alternating in one chat, each saved in its own form | `test_mobile.py`, `PhoneTurn` and `RealHermes` (the second uses Hermes's own label for a turn) | Pass |
| 4b | No label, an unknown kind, a malformed label, a Hermes without the call and a failing call all keep the tag | `test_mobile.py`, `NoLabel` | Pass |
| 4c | The text is plain lines: a value cannot add a line, a control character or a second board | `test_mobile.py`, `SafeText` | Pass |
| 4d | A plugin run in its own process reads the label through `ctx` | `test_mobile.py`, `Hosted`, against a stand-in for the hosted `ctx` | Pass, not run under a real hosted gateway |
| 4e | A reply saved as text stays text in Hermes Desktop, and the board is still saved and can be answered | `test_mobile.py`, `test_a_reply_saved_as_text_stays_text`, `test_the_board_is_still_saved` | Pass: this is the limit, written down |
| 4f | The whole check (types, lint, JavaScript and Python tests, build, contrast) | `npm run check` | Pass |
| 5 | A Desktop-made board opened in the iOS app shows the raw tag | manual, part A step 1 | Pass on 2026-12-24: raw tag shown, board drawn in Hermes Desktop |
| 6 | A board asked for in the iOS app shows the raw tag | manual, part A step 2 | Pass on 2026-12-24: raw tag shown |
| 7 | The iOS app's turns carry the kind `mobile` | manual, part B step 4 | Pass on 2026-12-24: `{'kind': 'mobile', 'name': 'hermes-mobile-ios', 'version': '1.0.0'}` on the `desktop` surface |
| 8 | What the app shows while the reply streams | manual, part A step 2 | Not recorded |
| 9 | With the candidate, the phone-made reply is text on the phone and in Hermes Desktop | manual, part B step 5 | Pass on 2026-12-24: text on the phone and in Hermes Desktop; the Desktop-made reply in the same chat stayed a board in Desktop |
| 10 | Android | not planned here | Not tested |

## What was not touched

No gateway was started or restarted for this spike or the candidate, and no profile, credential, phone or Tailscale setting was changed. The trace runs in a temporary Hermes home that is deleted when it ends, calls no model and opens no network connection.
