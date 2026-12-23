import { Button } from '@hermes/plugin-sdk'
import { type ReactNode, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Loaded } from '../core/Board.tsx'
import type { NumberStyle } from '../core/format.ts'
import { ACCENT_RATIO, accentProblem, type Mode, usableAccent } from '../theme/accent.ts'
import { type Choices, type ChoiceStore, NUMBER_STYLES, SPACINGS } from '../theme/choices.ts'
import { LookRoot } from '../theme/LookRoot.tsx'
import { THEME_NAMES, THEME_NOTES, THEMES, type ThemeId } from '../theme/themes.ts'
import { THEME_COLORS } from '../theme/themes/colors.ts'
import { sampleBoard } from './sample.ts'

const SPACING_NAMES: Record<Choices['spacing'], string> = { compact: 'Compact', regular: 'Regular', roomy: 'Roomy' }
const NUMBER_NAMES: Record<NumberStyle, string> = {
  auto: "Automatic, by the app's language",
  'comma-dot': '1,234.5',
  'dot-comma': '1.234,5',
  'space-comma': '1 234,5'
}
const HEX = /^#?([0-9a-f]{6})$/i

/** Light or dark, as Hermes marks its page, or as the system says when it gives no mode. */
function currentMode(): Mode {
  const marked = document.documentElement.getAttribute('data-hermes-mode')
  if (marked === 'light' || marked === 'dark') return marked
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * One group of radio buttons. Tab reaches the group and the arrow keys move within it.
 * With `notes`, each choice has one line under its name, read out as the choice's description.
 */
function Options<Value extends string>({
  columns,
  label,
  names,
  notes,
  onChange,
  value,
  values
}: {
  columns?: boolean
  label: string
  names: Record<Value, string>
  notes?: Record<Value, string>
  onChange: (value: Value) => void
  value: Value
  values: readonly Value[]
}) {
  const name = useId()
  return (
    <fieldset className="inlay-settings-group">
      <legend>{label}</legend>
      <div className="inlay-settings-options" data-columns={columns || undefined}>
        {values.map(option =>
          notes ? (
            <label className="inlay-settings-option" data-noted key={option}>
              <input
                aria-describedby={`${name}-${option}-note`}
                aria-labelledby={`${name}-${option}-name`}
                checked={option === value}
                name={name}
                onChange={() => onChange(option)}
                type="radio"
                value={option}
              />
              <span className="inlay-settings-option-text">
                <span id={`${name}-${option}-name`}>{names[option]}</span>
                <span className="inlay-settings-option-note" id={`${name}-${option}-note`}>
                  {notes[option]}
                </span>
              </span>
            </label>
          ) : (
            <label className="inlay-settings-option" key={option}>
              <input checked={option === value} name={name} onChange={() => onChange(option)} type="radio" value={option} />
              <span>{names[option]}</span>
            </label>
          )
        )}
      </div>
    </fieldset>
  )
}

/** A custom accent, with the guard that refuses a color too faint to read on the chosen theme. */
function Accent({ choices, look }: { choices: ChoiceStore; look: Choices }) {
  const note = useId()
  const [refused, setRefused] = useState<string | null>(null)
  const [typed, setTyped] = useState<string | null>(null)
  const accent = usableAccent(look)
  // A saved accent can be too faint on a theme picked later. Boards then keep that theme's own accent.
  const unusable = look.accent && !accent ? accentProblem(look.accent, look.theme) : null

  const tooFaint = (color: string, mode: Mode, ratio: number, kept: string) =>
    `${color} is too faint on the ${mode} version of ${THEME_NAMES[look.theme]}: its contrast with the board is ${ratio.toFixed(1)} to 1 and it needs ${ACCENT_RATIO} to 1. ${kept}`

  const choose = (color: string) => {
    const problem = accentProblem(color, look.theme)
    if (problem) {
      setRefused(tooFaint(color, problem.mode, problem.ratio, accent ? `The accent stays ${accent}.` : "The theme's own accent stays."))
      return
    }
    setRefused(null)
    setTyped(null)
    choices.set({ accent: color })
  }
  const type = (text: string) => {
    setTyped(text)
    const found = HEX.exec(text.trim())
    if (found) choose(`#${found[1]!.toLowerCase()}`)
    else setRefused(null)
  }
  const clear = () => {
    setRefused(null)
    setTyped(null)
    choices.set({ accent: null })
  }

  return (
    <fieldset className="inlay-settings-group">
      <legend>Accent color</legend>
      <div className="inlay-settings-accent">
        <label className="inlay-settings-field">
          <span>Pick a color</span>
          <input aria-describedby={note} onChange={event => choose(event.target.value.toLowerCase())} type="color" value={accent ?? THEME_COLORS[look.theme][currentMode()].accent} />
        </label>
        <label className="inlay-settings-field">
          <span>Or type it, such as #3b6fd4</span>
          <input
            aria-describedby={note}
            autoCapitalize="off"
            autoComplete="off"
            maxLength={7}
            onChange={event => type(event.target.value)}
            placeholder="The theme's own"
            spellCheck={false}
            type="text"
            value={typed ?? accent ?? ''}
          />
        </label>
        <Button disabled={!look.accent} onClick={clear} size="sm" variant="outline">
          Use the theme's accent
        </Button>
      </div>
      <p className="inlay-settings-note" id={note}>
        The accent has to be readable on the board in both light and dark, so a pale or very dark color is refused.
      </p>
      {refused ? (
        <p className="inlay-settings-problem" role="alert">
          {refused}
        </p>
      ) : (
        unusable && (
          <p className="inlay-settings-problem" role="status">
            {tooFaint(look.accent!, unusable.mode, unusable.ratio, "Boards use the theme's own accent while this theme is chosen.")}
          </p>
        )
      )}
    </fieldset>
  )
}

/** One button that asks before it returns every choice to its default. */
function Reset({ choices }: { choices: ChoiceStore }) {
  const [asking, setAsking] = useState(false)
  const [done, setDone] = useState(false)
  const row = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  // The button under the keyboard goes away when the question opens or closes, so the keyboard is moved to the next one.
  useEffect(() => {
    if (moved.current) row.current?.querySelector('button')?.focus()
    moved.current = false
  }, [asking])
  const ask = (open: boolean) => {
    moved.current = true
    setAsking(open)
  }
  return (
    <div className="inlay-settings-group">
      <div className="inlay-settings-reset" ref={row}>
        {asking ? (
          <div aria-label="Reset to defaults" role="group">
            <p>Return the theme, accent, spacing and number format to their defaults?</p>
            <Button
              onClick={() => {
                choices.reset()
                setDone(true)
                ask(false)
              }}
              size="sm"
            >
              Reset
            </Button>{' '}
            <Button onClick={() => ask(false)} size="sm" variant="outline">
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            onClick={() => {
              setDone(false)
              ask(true)
            }}
            size="sm"
            variant="outline"
          >
            Reset to defaults
          </Button>
        )}
      </div>
      <p className="inlay-settings-note" role="status">
        {done && !asking ? 'Every choice is back to its default.' : ''}
      </p>
    </div>
  )
}

/** Settings, Plugins, Hermes Inlay: how boards look, with a sample board that follows every choice. */
export function SettingsPage({ choices }: { choices: ChoiceStore }): ReactNode {
  const look = useSyncExternalStore(choices.subscribe, choices.get)
  const sample = useMemo(sampleBoard, [])
  return (
    <div className="inlay-settings">
      <p className="inlay-settings-note">
        These choices change how every board looks, at once and without a restart. They are stored on this device only, and they do not change the text version
        of a board shown in places that cannot draw one.
      </p>
      <div className="inlay-settings-columns">
        <div className="inlay-settings-controls">
          <Options<ThemeId> columns label="Theme" names={THEME_NAMES} notes={THEME_NOTES} onChange={theme => choices.set({ theme })} value={look.theme} values={THEMES} />
          <Accent choices={choices} look={look} />
          <Options label="Spacing" names={SPACING_NAMES} onChange={spacing => choices.set({ spacing })} value={look.spacing} values={SPACINGS} />
          <Options label="Number format" names={NUMBER_NAMES} onChange={numbers => choices.set({ numbers })} value={look.numbers} values={NUMBER_STYLES} />
          <Reset choices={choices} />
        </div>
        <section aria-label="Preview" className="inlay-settings-preview">
          <LookRoot choices={choices}>
            <Loaded board={sample} />
            <div className="inlay-block inlay-sample-accent">
              <span aria-hidden="true" className="inlay-sample-accent-mark" />
              <span>Accent</span>
            </div>
          </LookRoot>
        </section>
      </div>
    </div>
  )
}
