# Style variables

Every visual value a block shows comes from one of these variables. They are defined in `src/theme/tokens.css`, and a theme restyles every block by setting them. No block file needs editing when a theme is added.

Three checks keep this true:

- `npm run check:styles` fails when a block's styles hold a fixed color, font, type value, border, corner, shadow or spacing value, and names the file and line.
- `npm run check:palette` fails when the eight series colors are too faint or too alike, in light or in dark.
- A test (`tests/style-variables.test.ts`) fails when a variable in `tokens.css` is missing from this page, or when this page lists a variable that no longer exists.

With no theme chosen, the colors follow the active Hermes theme, the fonts and letter spacing are those of the Hermes chat, and boards look as they did before the variables were added.

## Color

| Variable | Purpose | Default |
| --- | --- | --- |
| `--inlay-ink` | Main text and numbers. | Hermes primary text |
| `--inlay-ink-soft` | Labels, notes and other quiet text. | Hermes secondary text |
| `--inlay-line` | Dividers inside a board. | Hermes light stroke |
| `--inlay-line-strong` | The frame around a board. | Hermes stroke |
| `--inlay-surface` | The fill behind a board. | Hermes widget surface |
| `--inlay-surface-soft` | A second, quieter fill, for example a table's heading row. | 4% of the main text color |
| `--inlay-hover` | The fill under the pointer on a row or a control. | Hermes control hover fill |
| `--inlay-accent` | The one emphasis color. | Hermes accent |
| `--inlay-focus` | The outline on the part that has keyboard focus. | Hermes accent |
| `--inlay-good` | A change for the better. Always shown with an arrow or a word, never alone. | Hermes green |
| `--inlay-bad` | A change for the worse, and errors. Always shown with an arrow or a word, never alone. | Hermes red |
| `--inlay-warn` | Something to watch or be careful about. Always shown with an icon or a word, never alone. | `#a16207` in light, `#eab308` in dark |

## Chart series

A chart takes these in order and never skips or reorders them, because the order is part of what keeps neighbors apart for people with a color-vision difference. A ninth series is not given a made-up color. Each variable has a light value and a dark value, and the dark values apply when Hermes is in dark mode.

| Variable | Purpose | Light | Dark |
| --- | --- | --- | --- |
| `--inlay-series-1` | First series: blue. | `#2457fc` | `#4790d8` |
| `--inlay-series-2` | Second series: red. | `#e75e70` | `#f8907f` |
| `--inlay-series-3` | Third series: orange. | `#9f3501` | `#d05320` |
| `--inlay-series-4` | Fourth series: aqua. | `#2a9b7c` | `#4ae6d6` |
| `--inlay-series-5` | Fifth series: violet. | `#770fbb` | `#ab4afb` |
| `--inlay-series-6` | Sixth series: yellow. | `#b08505` | `#fec84b` |
| `--inlay-series-7` | Seventh series: magenta. | `#d719ad` | `#bf6aa5` |
| `--inlay-series-8` | Eighth series: green. | `#0a693c` | `#6db53c` |

What `npm run check:palette` requires of each set of eight:

| Rule | Limit | Light | Dark |
| --- | --- | --- | --- |
| Contrast of every color against the block surface | at least 3 to 1 | 3.23 at the lowest | 3.91 at the lowest |
| Distance between neighbors in the order, with protan, deutan and tritan vision | at least 8 | 14.5 at the closest | 15.3 at the closest |
| Distance between any other two, with protan, deutan and tritan vision | at least 6 | 7.1 at the closest | 7.5 at the closest |
| Distance between any two, with usual vision | at least 15 | 15.9 at the closest | 16.0 at the closest |

Distances are OKLab distances times 100. The surfaces checked are the standard Hermes widget surface and the stand-in the review pictures use: `#fdfdfd` and `#fafafa` in light, `#121213` and `#1e1e21` in dark. A Hermes skin with an unusual surface is not covered by the check.

Pairs that are not neighbors can be as close as 7 for some color-vision differences. A chart where any series can sit next to any other, such as a scatter plot, should label its series directly and not rely on color.

## Type

| Variable | Purpose | Default |
| --- | --- | --- |
| `--inlay-font-text` | Font for body text. A system font stack: sans-serif, serif or monospace. | Unset, so the Hermes chat font is kept |
| `--inlay-font-heading` | Font for the board title and block titles. | Unset, so the Hermes chat font is kept |
| `--inlay-font-number` | Font for large numbers, such as a metric's value. | Unset, so the Hermes chat font is kept |
| `--inlay-tracking` | Letter spacing for text. | Unset, so the Hermes chat spacing is kept |
| `--inlay-number-tracking` | Letter spacing for large numbers. | `-0.015em` |
| `--inlay-size-small` | Labels and notes. | `0.75rem` |
| `--inlay-size-body` | Body text. | `0.8125rem` |
| `--inlay-size-title` | The board title. | `0.875rem` |
| `--inlay-size-number` | Large numbers. | `1.5rem` |
| `--inlay-weight-strong` | Weight of large numbers and other strong text. | `600` |
| `--inlay-heading-weight` | Weight of the board title and block titles. | Same as `--inlay-weight-strong` |
| `--inlay-heading-case` | Letter case of the board title and block titles: `none`, `uppercase`, `lowercase` or `capitalize`. | `none` |

A style that uses one of the four unset variables gives `inherit` as the fallback, for example `font-family: var(--inlay-font-number, inherit)`.

## Spacing

| Variable | Purpose | Default |
| --- | --- | --- |
| `--inlay-space-scale` | What every spacing step below is multiplied by. The reader's spacing choice sets it: compact is `0.75`, regular is `1` and roomy is `1.25`. | `1` |
| `--inlay-space-1` | The smallest gap, between a label and its value. | `0.25rem` times the scale |
| `--inlay-space-2` | A small gap, between parts of one item. | `0.5rem` times the scale |
| `--inlay-space-3` | The gap under a title and around a board. | `0.75rem` times the scale |
| `--inlay-space-4` | Padding inside a block and the gap between columns. | `1rem` times the scale |
| `--inlay-space-5` | The gap between rows of items. | `1.25rem` times the scale |

## Frame and motion

| Variable | Purpose | Default |
| --- | --- | --- |
| `--inlay-border-width` | Thickness of the frame and of every divider. | `1px` |
| `--inlay-corner` | Corner radius of a board. | `0.625rem` |
| `--inlay-corner-small` | Corner radius of small parts inside a block. | `0.25rem` |
| `--inlay-shadow` | Shadow under a board. | `none` |
| `--inlay-motion` | Duration and easing of every transition. Motion is switched off when the system asks for reduced motion. | `140ms ease-out` |
