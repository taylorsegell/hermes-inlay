# Security

## Report a problem

Please report a security problem in private, not in a public issue. On the repository page, open the Security tab and choose "Report a vulnerability". GitHub sends the report to the maintainer only.

Say what you did, what happened and what you expected, and name your Hermes version and the plugin version from `plugin.yaml`. A board that reproduces the problem helps a great deal.

You should get a first answer within a week. A fix for a confirmed problem ships in a new release, and the release notes credit you unless you ask them not to.

## What counts

The plugin draws data that a model sends, and it sends a chat message when you click. These are the problems that matter most:

- A board that runs script, loads something from the network or draws outside its own frame.
- A click that sends something other than the message shown in the chat, or that sends without a click.
- A board that reads or changes another chat's boards or any file outside the plugin's own storage.
- A board that gets past the checks in `board/check.py` or the schema in `schema/blocks.json`.

The README sections "What a click sends" and "Data" describe the intended behavior. Anything that breaks those promises is a security problem.

## Supported versions

Only the latest release gets fixes.
