# Contributing

Thank you for wanting to help. Bug reports, small fixes and new blocks are all welcome.

## Before you start

- For a bug, open an issue with the board that shows it, your Hermes version and the surface you used, such as the desktop app or the command line.
- For a new block or a change to how an existing one behaves, open an issue first so the shape can be agreed before you write code.
- For a security problem, follow [SECURITY.md](SECURITY.md) and do not open a public issue.

## Set up

You need Node 22 or later and a Hermes 1.1.0 or later checkout. Set `HERMES_SOURCE` if yours is not at `~/.local/share/hermes-agent`.

```bash
npm install --ignore-scripts
npm run check
```

`npm run check` runs the type check, both test suites, the build, the check that Hermes will accept the built file, the theme and style checks, and the contrast check. The Python tests use Hermes's own Python and a temporary Hermes home, so they never touch your real one.

`npm run check` must pass before you open a pull request. The same command runs on every pull request.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/blocks/<type>/` | One block: its fields, rules, sample, drawing and styles |
| `src/theme/tokens.css` | Every color, size and space, based on the Hermes theme |
| `src/core/` | Loading, checking, sending an answer, and the shared loading, empty and error states |
| `__init__.py` | What Hermes is given, declared with `hermes_sdk`: the tool, the text hook and the prompt section |
| `board/` | The Python half: check, storage, text version and the tool |
| `schema/blocks.json` | Written from `src/blocks` by the build. Do not edit it by hand |
| `fixtures/boards.json` | Example boards that both languages must judge the same way |
| `fixtures/interactive/` | The same for the blocks a reader answers |
| `fixtures/nested/` | The same for boards with blocks inside blocks, and the schema those tests use |
| `desktop/plugin.js` | The built file Hermes loads. It is committed because installing does not run a build |
| `themes/` | The theme files. `npm run themes` turns them into `src/theme/themes/` |

`docs/theme-adjustments.md` lists every color whose lightness was changed so that text stays readable.

## Add a block

1. Create `src/blocks/<type>/` with `schema.ts`, the drawing, its styles and `index.ts`.
2. Add it to `src/core/registry.ts` and its styles to `src/theme/styles.ts`.
3. Add `board/blocks/<type>.py` with the rules a schema cannot express and the text version.
4. Add good and bad examples to `fixtures/boards.json`, then run `npm run check`.

## Blocks inside blocks

A block can be a container that holds other blocks. Section, columns and tabs are containers.

- A container's definition lists its slots, the fields that each hold a list of whole blocks. A slot is a path such as `children`, or `tabs[].blocks` for one list per tab. Declare the field with `blockList()` from `src/core/slots.ts`.
- Any block can be a child. A child needs no change to be nested.
- Containers can sit inside one another up to three deep. The limit of 12 blocks counts every block at every level.
- A problem inside a container names the top-level block and then the path to the field, such as block 2, `children[0].metrics[1].value`.
- A child that is invalid or fails to draw shows its own error. Its container and the blocks beside it still draw.
- The container's drawing gets a `slot` function and calls it with a slot's path, such as `slot('children')`, to get those children drawn.
- In text, a container is its title followed by the text of every child in order.
- The Python half reads the slots from `schema/blocks.json`, so a container's Python file only needs its `rules`.

## What a pull request needs

- One change per pull request, with a description of what it does and why.
- Tests for the change. A block needs good and bad examples in `fixtures/boards.json`, because both the TypeScript half and the Python half must judge them the same way.
- The built files. `desktop/plugin.js` and `schema/blocks.json` are committed because installing the plugin does not run a build, so run `npm run check` and commit what it writes.
- No new network requests, and no change to what a click sends without a matching change to the README.

## License

By contributing you agree that your work is released under the MIT license in `LICENSE`. Theme files in `themes/` are under the Apache License 2.0.
