// The colors the Hermes theme takes from the app, as six-digit hex, for the contrast check.
//
// With no theme chosen a board reads the app's own `--ui-*` variables, so there is no value in this
// project to check. These stand in for them: the standard Hermes look, worked out from the styles of
// Hermes Desktop 1.0.4 on 2026-12-18. Text is the app's text color at 94% (main) and 74% (quiet) over
// the widget surface. A reader who picks another Hermes skin gets that skin's colors, which this
// check cannot see.
import { mix } from './css-color.mjs'

function look({ text, surface, accent, green, red }) {
  return {
    '--ui-text-primary': mix(text, 0.94, surface),
    '--ui-text-secondary': mix(text, 0.74, surface),
    '--ui-widget-surface-background': surface,
    '--ui-accent': accent,
    '--ui-green': green,
    '--ui-red': red
  }
}

export const HERMES = {
  light: look({ text: '#1f2328', surface: mix('#f6f8fa', 0.22, '#fcfcfc'), accent: '#0053fd', green: '#1f8a65', red: '#cf2d56' }),
  dark: look({
    text: '#e6edf3',
    surface: mix(mix('#010409', 0.38, '#161618'), 0.88, '#000000'),
    accent: '#4a84fe',
    green: '#55a583',
    red: '#e75e78'
  })
}
