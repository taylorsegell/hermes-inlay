# Known limits

## Hermes versions

Version 0.2.0 needs Hermes 1.1.0 or later. Its agent half is written with `hermes_sdk`, the Python plugin SDK that first shipped in Hermes 1.1.0, and the plugin catalog asks new Python plugins to use it. An older Hermes has no `hermes_sdk`, so it skips the plugin instead of loading it.

Hermes 1.0.4 to 1.0.8 can still run version 0.1.0, which draws the same blocks. Install it by its commit with `hermes plugins install taylorsegell/hermes-inlay --ref 059eec7f643406200f4df383abd60f0c1c5a9a45 --enable`. Version 0.1.0 gets no further fixes.

Boards saved by 0.1.0 still open after the update, because both versions keep them in the same folder.

## Saved boards are never deleted

Every board the agent draws and every answer is one small JSON file in the plugin's data folder. The plugin has no clean-up: files stay after the chat is deleted, after the plugin is switched off and after it is removed. A board is at most 256 KB and an answer at most 16 KB. The README names the folder.

## Buttons and forms

A board can ask the reader something with three blocks: actions (one to four buttons), choice (two to eight options) and form (one to eight fields). The answer is sent to the agent as the reader's own chat message. The README says what a click sends.

What these blocks do not do:

- A button only sends text. It cannot run a tool, open a link or change a setting.
- An answer cannot be edited or sent twice. The reader types a new message to change it.
- There is no password, file, date or slider field, and no widget that updates the board as the reader moves it.
- A board can send only while its chat is open on screen or Hermes accepts the message for that chat. If neither route takes it, the block says the answer could not be sent and stays open.
- If Hermes saves the answer, fails to send it and then cannot be reached to take the save back, the block shows as answered although no message was sent. The reader types the answer instead.
- A second window that already shows the same board keeps its controls until it loads the board again. A click there sends nothing, because the answer is already saved, and the block then shows the first answer.
- The agent words the buttons. The message a button sends is shown as its tooltip and in the chat, but a reader who does not read it can send something they did not mean.

How they were tested: the routes a click uses were tried by hand in real Hermes chats on 2026-12-22 with a test block (`docs/tests-2026-12.md`, section 1). The three blocks themselves are covered by automated tests against a stand-in for Hermes. Whether they have been used by hand in the Hermes desktop app is recorded in `docs/release-checks.md`. Not tried: a click while another reply is streaming in the same chat, and a board in a chat that is off screen.

The answer route is new in the backend half, so the gateway must be restarted once after an update before answers can be saved. Until then a click reports that the answer could not be saved and sends nothing.

## First run

After `hermes plugins install --enable`, the desktop half is still off. Hermes ships the desktop half of a plugin as a choice the reader makes in Settings, then Plugins, and the plugin cannot switch itself on. Until then the agent half works and each reply shows the raw `::hermes-inlay` tag as text. This was seen in the desktop app on 2026-12-22: switching Hermes Inlay on turned the tag in an existing reply into the board without resending the message.

## Old GenUI boards

This plugin does not draw or convert boards made by the GenUI plugin. Its tag is `::hermes-inlay` and GenUI's is `::blocks`, so a GenUI board in an old chat is left alone and this plugin shows no error for it. With GenUI switched off, Hermes decides how that old tag looks. This is covered by the automated tests, and an old chat that holds a GenUI board tag was opened by hand in the desktop app on 2026-12-22 with no error from this plugin (`docs/release-checks.md`).

## Surfaces and setups not tested

Release 0.1.0 was tested on Hermes Agent 1.0.7 through the command line, in the automated tests and in headless pictures, on one profile. The desktop window could not be driven by the test tools, so the checks in the app were done by hand on 2026-12-22 on Hermes Agent 1.0.8, in one of the two interfaces: every block, the three answer blocks, keyboard use with reduced motion on, light and dark, and a narrow window. The following were not tested.

- **Hermes Webapp.** Not tested, because no way to drive it was available in the release session. If the Webapp loads desktop plugins the board should draw as it does in the desktop app, but that has not been seen. If it does not, what the reader sees there is not known.
- **A remote Hermes server.** Not tested, because no remote server was available. Boards are saved by the Python half on the machine that runs the agent. Whether the desktop app opens them from a remote server has not been checked.
- **A second profile.** Not tested, because only one profile exists and creating one was outside the changes allowed for the test. Boards are saved under each profile's own plugin data, so a board should only open in the profile that drew it.
- **The desktop half switched off and on, and the classic and redesigned interfaces.** Checked by hand on that one board only. The layout blocks, text and callouts were not checked this way. See `docs/release-checks.md`.
- **Messaging surfaces such as Telegram, Discord or Slack.** Not tested live. The text the plugin writes for them is covered by the automated tests.

## Operating systems

Tested on macOS 27.0.1 on Apple silicon only. Windows, Linux and macOS on Intel were not tested. The plugin has no code of its own for any one system, but nothing has been seen running there.
