# Manual test on a real iPhone

Status: **parts A and B run on 2026-12-24**. In part A the iOS app showed the raw tag for a board made in Hermes Desktop and for a board asked for from the phone. In part B, with the candidate in a throwaway agent on Hermes Agent 1.0.8 and no gateway restart, a board asked for from the phone arrived as readable text on the phone and in Hermes Desktop, a board asked for from Desktop in the same chat was still drawn in Desktop, and the turns were labelled `mobile` (`hermes-mobile-ios` 1.0.0) and `desktop`. What the app shows while a reply arrives and a typed answer from the phone were not recorded. It needs a physical iPhone, the app from the App Store and a Nous Portal sign-in, so only the owner of the phone can run it. A simulator or a headless run is not a substitute, because the app is not public and cannot be built or driven from source.

The test is in two parts. Part A changes nothing and takes about five minutes. Part B tries the candidate in a throwaway agent and takes about fifteen.

## What this test does not touch

- It does not restart the gateway. Hermes makes a new agent through the gateway that is already running, and loads a newly enabled plugin in the next chat ([agents](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/apps/docs/content/en/user-guide/profiles.md), [plugins guide](https://github.com/NousResearch/hermes-agent/blob/v1.1.0/apps/docs/content/en/user-guide/features/plugins.md)).
- It does not change Web access, Tailscale, Cloudflare or the phone's pairing. It assumes the phone is already connected. If it is not, connecting it is its own decision and is not part of this test.
- It does not change the plugin in the agent you use every day. The candidate goes only into the throwaway agent.

If any step asks for a restart, a new sign-in or a new pairing, stop there and send back what you have. A second gateway on another port would also work as a disposable instance, but the phone could only reach it through a new Tailscale or Cloudflare route and a new sign-in, so it is not used here.

Use made-up data only. The prompt below invents its own:

> Invent three coffee carts with cups sold and revenue for one week. Show them as a board with two metrics, a table and a bar chart, and end with buttons asking which cart gets a new grinder.

## Part A: the plugin as released, nothing changed

This needs Hermes Inlay 0.1.0 already installed in an agent the phone can see. It adds two chats with made-up data to that agent, which you can delete afterwards.

1. In **Hermes Desktop**, send the prompt in a new chat. A board is drawn. Do not press a button. On the **iPhone**, open that same chat without sending anything, and take a screenshot. Write down which of these you see: the raw `::hermes-inlay{…}` line, nothing where the board should be, an error, or something else.
2. On the **iPhone**, start a new chat and send the same prompt. Take one screenshot while the reply is still arriving and one when it is done. Write down what the phone shows in each.
3. In **Hermes Desktop**, open the chat from step 2 and write down whether the board is drawn there.

## Part B: the candidate, in a throwaway agent

1. Make the agent and install the candidate into it, pinned to the commit under test. The probe only logs which client sent a turn.

   ```bash
   hermes profile create inlay-ios-test
   ```

   ```bash
   hermes -p inlay-ios-test plugins install taylorsegell/hermes-inlay --ref cc30e5b715c99cce55245cad739c7646a6a8f403 --enable
   ```

   The check used a small test plugin that logs which client sent each turn. It was removed once the check was done, and it is still in the history at commit `7f0d100287e2472f46c5d246ecb8a38c1fab9be0` under `docs/spikes/ios-app/client-label-probe/`. Copy that folder into that agent's `plugins` folder as `inlay-client-label-probe`, then enable it:

   ```bash
   hermes -p inlay-ios-test plugins enable inlay-client-label-probe
   ```

2. In Hermes Desktop, switch to `inlay-ios-test` and switch Hermes Inlay on under Settings, Plugins.
3. Make `inlay-ios-test` one of the agents the phone shows. The app asks which agents to show when it connects. If it only lets you change that by signing in or pairing again, stop here. Part A's results are still worth sending.
4. On the **iPhone**, start a new chat with `inlay-ios-test` and send the prompt. Take one screenshot while the reply is arriving and one when it is done. Then find the probe's lines on the computer:

   ```bash
   grep -r "inlay-client-label-probe" ~/.hermes/profiles/inlay-ios-test/logs ~/.hermes/logs 2>/dev/null | tail -5
   ```

   Write down `platform=` and `client=` for that turn. If nothing is found, say so, since the log may be kept somewhere else on your setup.
5. In **Hermes Desktop**, open the chat from step 4 and write down what the reply looks like. Then send the prompt again in that same chat from Hermes Desktop, and write down whether a board is drawn. Look at that second reply on the phone and write down what it shows.
6. Optional, for the answer route: in that chat on the phone, type `Harbor` and send it. Confirm in Hermes Desktop that the chat holds exactly one new user message with that text.
7. Clean up:

   ```bash
   hermes profile delete inlay-ios-test
   ```

## What each result means

| Step | If you see | Then |
| --- | --- | --- |
| A1 | The raw tag | Finding 5 is confirmed on iOS. A board made in Hermes Desktop needs a change in Hermes or the app. |
| A1 | A readable card or the board | The app does more than the public record says. Stop and write it down before anything is merged. |
| A2 | The raw tag | Finding 7 is confirmed, and the candidate is worth having. |
| B4 | The board's text on the phone, and `client=` with kind `mobile` in the log | Finding 10 is confirmed and the candidate works. |
| B4 | The raw tag, and `client=None` or another kind | The phone's turns cannot be told apart this way. The candidate changes nothing and path D needs another signal. |
| B4 | The raw tag while the reply arrives, then text | Finding 15 is answered. It is a short flash and is written into the known limits. |
| B5 | Text for the phone's reply and a board for the desktop's reply, in Hermes Desktop | Expected. Each reply is saved once, in the form its own sender can read. |
| B5 | The raw tag on the phone for the desktop's reply | Expected. It is the limit only Hermes or the app can lift. |

## What to send back

The screenshots, the log lines from step B4 with nothing else from the log, the iOS version, the app version from its settings page, and the Hermes version from `hermes --version`.
