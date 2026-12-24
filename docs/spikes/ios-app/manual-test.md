# Manual test on a real iPhone

Status: **blocked**. It needs a physical iPhone, the app from the App Store and a Nous Portal sign-in, so only the owner of the phone can run it. Nothing here has been run. A simulator or a headless run is not a substitute, because the app is not public and cannot be built or driven from source.

It takes about 20 minutes once the phone is connected.

## Before you start

- An iPhone on iOS 26.0 or later with "Hermes Agent by Nous Research" from the App Store.
- Hermes Agent 1.1.0 or later on the computer, with Hermes Desktop.
- The phone already connected to the gateway as the [mobile guide](https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/user-guide/mobile.md) describes. Connecting it changes Web access and Tailscale or Cloudflare settings and may need a gateway restart, so that part is the owner's own decision and is not a step of this test.
- Use made-up data only. The prompt below invents its own.

## Steps

1. Make a throwaway agent and install both plugins into it. The probe only logs which client sent a turn.

   ```bash
   hermes profile create inlay-ios-test
   ```

   ```bash
   hermes -p inlay-ios-test plugins install taylorsegell/hermes-inlay --enable
   ```

   Copy `docs/spikes/ios-app/client-label-probe/` from this branch into that agent's `plugins` folder as `inlay-client-label-probe`, then enable it:

   ```bash
   hermes -p inlay-ios-test plugins enable inlay-client-label-probe
   ```

   Restart the gateway so both load, and switch Hermes Inlay on in Hermes Desktop under Settings, Plugins. In the phone app, add `inlay-ios-test` to the agents shown on the phone.

2. In **Hermes Desktop**, in a new chat with `inlay-ios-test`, send this:

   > Invent three coffee carts with cups sold and revenue for one week. Show them as a board with two metrics, a table and a bar chart, and end with buttons asking which cart gets a new grinder.

   Expected: a board is drawn. Take a screenshot. Do not press a button.

3. On the **iPhone**, open that same chat without sending anything. Take a screenshot of the reply. Write down which of these you see: the raw `::hermes-inlay{…}` line, nothing where the board should be, an error, or something else.

4. On the **iPhone**, start a new chat with `inlay-ios-test` and send the same prompt. Watch the reply arrive and take one screenshot while it is still streaming and one when it is done. Write down what the phone shows in each.

5. On the computer, find the probe's lines:

   ```bash
   grep -r "inlay-client-label-probe" ~/.hermes/profiles/inlay-ios-test/logs ~/.hermes/logs 2>/dev/null | tail -5
   ```

   Write down `platform=` and `client=` for the turn from step 2 and the turn from step 4. If nothing is found, say so, since the log may be kept somewhere else on your setup.

6. In **Hermes Desktop**, open the chat from step 4. Write down whether the board is drawn there.

7. Optional, for the answer route: in the step 4 chat on the phone, type `Harbor` and send it. Confirm in Hermes Desktop that the chat holds exactly one user message with that text.

8. Clean up:

   ```bash
   hermes profile delete inlay-ios-test
   ```

## What each result means

| Step | If you see | Then |
| --- | --- | --- |
| 3 | The raw tag | Finding 5 is confirmed on iOS. A Desktop-made board needs a change in Hermes or the app. |
| 3 | A readable card or the board | The app does more than the public record says. Stop and write it down before building anything. |
| 4 | The raw tag | Finding 7 is confirmed. The text version for phone turns would help. |
| 5 | `client={'name': 'hermes-mobile-ios', 'kind': 'mobile'}` on the phone turn | Finding 10 is confirmed, and the text version can key on it. |
| 5 | `client=None` on the phone turn | The text version cannot tell a phone turn apart, and path D needs another signal. |
| 6 | The board | Expected today, since the saved reply holds the tag. |

## What to send back

The four screenshots, the two log lines from step 5 with nothing else from the log, the iOS version, the app version from its settings page, and the Hermes version from `hermes --version`.
