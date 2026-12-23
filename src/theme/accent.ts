import type { Choices } from './choices.ts'
import type { ThemeId } from './themes.ts'
import { THEME_COLORS } from './themes/colors.ts'

/** The least contrast an accent needs against the board's surface, the same as the contrast check asks of a theme's own. */
export const ACCENT_RATIO = 3
export type Mode = 'light' | 'dark'

/** "#rrggbb" to its relative luminance, from 0 for black to 1 for white. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(at => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The WCAG contrast ratio between two "#rrggbb" colors, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

/**
 * Why `color` cannot be the accent in `theme`: the first mode whose surface it is too faint on, with the
 * ratio it reaches there. Null when it can be read in both light and dark.
 */
export function accentProblem(color: string, theme: ThemeId): { mode: Mode; ratio: number } | null {
  for (const mode of ['light', 'dark'] as const) {
    const ratio = contrast(color, THEME_COLORS[theme][mode].surface)
    if (ratio < ACCENT_RATIO) return { mode, ratio }
  }
  return null
}

/** The reader's accent when boards can use it: one was picked and it can be read on the chosen theme. */
export function usableAccent({ accent, theme }: Pick<Choices, 'accent' | 'theme'>): string | null {
  return accent && !accentProblem(accent, theme) ? accent : null
}
