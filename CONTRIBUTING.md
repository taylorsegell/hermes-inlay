# Contributing

Thank you for wanting to help. Bug reports, small fixes and new blocks are all welcome.

## Before you start

- For a bug, open an issue with the board that shows it, your Hermes version and the surface you used, such as the desktop app or the command line.
- For a new block or a change to how an existing one behaves, open an issue first so the shape can be agreed before you write code.
- For a security problem, follow [SECURITY.md](SECURITY.md) and do not open a public issue.

## Set up

The README's [Development](README.md#development) section lists what you need and explains where things are. In short:

```bash
npm install --ignore-scripts
npm run check
```

`npm run check` must pass before you open a pull request. The same command runs on every pull request.

## What a pull request needs

- One change per pull request, with a description of what it does and why.
- Tests for the change. A block needs good and bad examples in `fixtures/boards.json`, because both the TypeScript half and the Python half must judge them the same way.
- The built files. `desktop/plugin.js` and `schema/blocks.json` are committed because installing the plugin does not run a build, so run `npm run check` and commit what it writes.
- No new network requests, and no change to what a click sends without a matching change to the README.

## License

By contributing you agree that your work is released under the MIT license in `LICENSE`. Theme files in `themes/` are under the Apache License 2.0.
