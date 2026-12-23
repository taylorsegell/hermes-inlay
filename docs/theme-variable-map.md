# How the theme files map onto the style variables

Checked on 2026-12-18 for task 2.1 of `add-block-foundations`.

The twelve files in `themes/` all hold the same 114 keys: 9 in the `theme` set, 53 in the `light` set and 52 in the `dark` set, plus one page rule under `css`. This table maps each key to a variable from `src/theme/tokens.css`, or says why the key is not used. A test (`tests/theme-map.test.ts`) fails when a theme file holds a key that this page does not name.

`scripts/build-themes.mjs` holds this mapping as code and writes each theme's CSS file from it. The mapping was first drafted here before any theme was built. On 2026-12-18 it was brought into line with decision 8 of the `add-themes-and-settings` design, which is the one the script follows: `muted`, `ring`, `letter-spacing` and `spacing` are no longer used, numbers take `font-mono`, and the shadow comes from `shadow`.

## Keys that map to a variable

| Key in the theme file | Variable | Note |
| --- | --- | --- |
| `card` | `--inlay-surface` | The fill behind a board. |
| `card-foreground` | `--inlay-ink` | Main text. |
| `muted-foreground` | `--inlay-ink-soft` | Labels and notes. |
| `accent` | `--inlay-hover` | The fill under the pointer. Its lightness is moved when main text would be hard to read on it. |
| `primary` | `--inlay-accent` | The one emphasis color. |
| `destructive` | `--inlay-bad` | A change for the worse. |
| `border` | `--inlay-line` and `--inlay-line-strong` | The files hold one border color. Dividers and the frame both take it. |
| `chart-1` to `chart-5` | `--inlay-series-1` to `--inlay-series-5` | See "Values the files do not hold" for series 6 to 8. |
| `radius` | `--inlay-corner` | `--inlay-corner-small` is worked out as 0.4 times this value, the ratio the defaults have. |
| `font-sans` | `--inlay-font-text` and `--inlay-font-heading` | Mapped to a system font stack, see below. The named font itself is not loaded. |
| `font-mono` | `--inlay-font-number` | Mapped to the monospace system stack, so large numbers line up in every named theme. |
| `shadow` | `--inlay-shadow` | The files hold seven shadow sizes. A board takes the one named `shadow`, which in all twelve files is the same value as `shadow-sm`. |

## Values that differ by theme, apart from colors

Colors map key by key as in the table above, with the `light` set used in light mode and the `dark` set in dark mode. The other values are listed here per theme. The `letter-spacing` and `spacing` columns are kept for reference and are not used. Where the `theme` set and the `light` or `dark` set of one file disagree, the `light` and `dark` sets are used, because they are the ones tied to a mode.

| Theme | `font-sans` in the file | System stack used | `radius` | `letter-spacing` | `spacing` |
| --- | --- | --- | --- | --- | --- |
| `lavender` | `Montserrat, sans-serif` | sans-serif | `0.35rem` | `0em` | `0.25rem` |
| `classic-corporate` | `Open Sans, sans-serif` | sans-serif | `1.3rem` | `0em` | `0.25rem` |
| `claymorphism` | `Plus Jakarta Sans, sans-serif` | sans-serif | `1.25rem` | `0em` | `0.25rem` |
| `dark-matter` | `Geist Mono, ui-monospace, monospace` | monospace | `0.75rem` | `0rem` | `0.25rem` |
| `deep-tech` | `Outfit, sans-serif` | sans-serif | `0.5rem` | `0.025em` | `0.25rem` |
| `graphite` | light `Montserrat, sans-serif`, dark `Inter, sans-serif` | sans-serif | `0.35rem` | `0em` | `0.25rem` |
| `mono-bold` | `Geist, sans-serif` | sans-serif | `0.5rem` | `0em` | `0.25rem` |
| `mono` | `Geist Mono, monospace` | monospace | `0rem` | `0em` | `0.25rem` |
| `northern-lights` | `Plus Jakarta Sans, sans-serif` | sans-serif | `0.5rem` | `0em` | `0.25rem` |
| `ocean-breeze` | `DM Sans, sans-serif` | sans-serif | `0.5rem` | `0em` | `0.25rem` |
| `sage-garden` | `Antic, ui-sans-serif, sans-serif, system-ui` | sans-serif | `0.35rem` | `0em` | `0.23rem` |
| `solar-dusk` | `Oxanium, sans-serif` | sans-serif | `0.3rem` | `0em` | `0.25rem` |

The system stacks, per decision 3 of the design:

| Stack | Value |
| --- | --- |
| sans-serif | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| serif | `ui-serif, Georgia, Cambria, "Times New Roman", Times, serif` |
| monospace | `ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace` |

No file uses a serif font for its text, so no theme starts on the serif stack. It stays available to a theme.

| Theme | `shadow`, light | `shadow`, dark |
| --- | --- | --- |
| `lavender` | `0px 4px 6px 0px hsl(240 30% 25% / 0.12), 0px 1px 2px -1px hsl(240 30% 25% / 0.12)` | same as light |
| `classic-corporate` | `0px 2px 0px 0px hsl(202.8169 89.1213% 53.1373% / 0.00), 0px 1px 2px -1px hsl(202.8169 89.1213% 53.1373% / 0.00)` | same as light |
| `claymorphism` | `2px 2px 10px 4px hsl(240 4% 60% / 0.18), 2px 1px 2px 3px hsl(240 4% 60% / 0.18)` | `2px 2px 10px 4px hsl(0 0% 0% / 0.18), 2px 1px 2px 3px hsl(0 0% 0% / 0.18)` |
| `dark-matter` | `0px 1px 4px 0px hsl(0 0% 0% / 0.05), 0px 1px 2px -1px hsl(0 0% 0% / 0.05)` | same as light |
| `deep-tech` | `0px 1px 3px 0px hsl(0 0% 0% / 0.17), 0px 1px 2px -1px hsl(0 0% 0% / 0.17)` | same as light |
| `graphite` | `0px 2px 0px 0px hsl(0 0% 20% / 0.15), 0px 1px 2px -1px hsl(0 0% 20% / 0.15)` | same as light |
| `mono-bold` | `0px 1px 2px 0px hsl(0 0% 0% / 0.18), 0px 1px 2px -1px hsl(0 0% 0% / 0.18)` | same as light |
| `mono` | `0px 1px 0px 0px hsl(0 0% 0% / 0.00), 0px 1px 2px -1px hsl(0 0% 0% / 0.00)` | same as light |
| `northern-lights` | `0 1px 3px 0px hsl(0 0% 0% / 0.10), 0 1px 2px -1px hsl(0 0% 0% / 0.10)` | same as light |
| `ocean-breeze` | `0px 4px 8px -1px hsl(0 0% 0% / 0.10), 0px 1px 2px -2px hsl(0 0% 0% / 0.10)` | same as light |
| `sage-garden` | `0px 1px 2px 0px hsl(225 27.7778% 14.1176% / 0.04), 0px 1px 2px -1px hsl(225 27.7778% 14.1176% / 0.04)` | `0px 1px 2px 0px hsl(0 0% 0% / 0.04), 0px 1px 2px -1px hsl(0 0% 0% / 0.04)` |
| `solar-dusk` | `0px 2px 3px 0px hsl(28 18% 25% / 0.18), 0px 1px 2px -1px hsl(28 18% 25% / 0.18)` | `0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 1px 2px -1px hsl(0 0% 5% / 0.18)` |

## Keys left unused

| Key in the theme file | Why it is not used |
| --- | --- |
| `background`, `foreground` | The page behind a board belongs to Hermes. A board only draws its own card, which takes `card` and `card-foreground`. |
| `popover`, `popover-foreground` | No block opens a floating panel. Lists and menus, where a later block needs them, come from Hermes's own parts. |
| `primary-foreground`, `accent-foreground`, `destructive-foreground` | No block writes text on an accent, hover or error fill. Text on the hover fill stays `--inlay-ink`. |
| `secondary`, `secondary-foreground` | A second button color. No block has two kinds of button. |
| `input` | The border of a form field. Form fields, where a later block needs them, come from Hermes's own parts. |
| `sidebar`, `sidebar-foreground`, `sidebar-primary`, `sidebar-primary-foreground`, `sidebar-accent`, `sidebar-accent-foreground`, `sidebar-border`, `sidebar-ring` | The plugin has no sidebar. |
| `font-serif` | No file applies it to its text. |
| `shadow-2xs`, `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl` | The other shadow sizes. One size is enough for a card in a chat. |
| `muted` | A second fill. `--inlay-surface-soft` is worked out from the theme's main text color instead, at 4%, as the default is. |
| `ring` | The focus outline. `--inlay-focus` follows the theme's accent, which is checked for contrast. |
| `letter-spacing`, `spacing` | Zero and 0.25rem in all but one file each. Boards keep the default letter spacing and spacing steps, and the reader's spacing choice scales the steps. |
| `shadow-color`, `shadow-opacity`, `shadow-blur`, `shadow-spread`, `shadow-offset-x`, `shadow-offset-y` | The parts the shadow sizes are built from. `shadow` already holds the result. |
| `tracking-normal` | The same value as `letter-spacing`. |
| `tracking-tighter`, `tracking-tight`, `tracking-wide`, `tracking-wider`, `tracking-widest` | Steps worked out from `tracking-normal`. Blocks use one letter spacing for text and one for large numbers. |
| The page rule under `css` | It sets letter spacing on the whole page. The plugin only styles its own boards, through `--inlay-tracking`. |

## Values the files do not hold

These variables have no key in any theme file.

| Variable | What a theme gets |
| --- | --- |
| `--inlay-series-6` to `--inlay-series-8` | The files hold five chart colors. Each theme's three more are in `scripts/theme-additions.json`, per mode. |
| `--inlay-good`, `--inlay-warn` | The files have no color for a change for the better or for something to watch. Each theme's green and amber are in `scripts/theme-additions.json`, per mode. |
| `--inlay-surface-soft`, `--inlay-focus` | Worked out from the theme's main text color and its accent, see "Keys left unused". |
| `--inlay-tracking`, `--inlay-space-1` to `--inlay-space-5` | The defaults. |
| `--inlay-space-scale` | The default. No theme sets it. The reader's spacing choice on the settings page does. |
| `--inlay-border-width` | 1px. A theme that wants a heavy frame sets it by hand. |
| `--inlay-heading-weight`, `--inlay-heading-case` | The default weight and no change of case. A theme sets them by hand. |
| `--inlay-number-tracking` | The default. |
| `--inlay-size-small`, `--inlay-size-body`, `--inlay-size-title`, `--inlay-size-number`, `--inlay-weight-strong` | The defaults. The files hold no type sizes. |
| `--inlay-motion` | The default. The files hold no motion values. |
