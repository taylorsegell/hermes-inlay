import { createContext, useCallback, useContext } from 'react'

export type NumberKind = 'number' | 'currency' | 'percent'

/** How numbers are grouped: by the app's language, or as 1,234.5, 1.234,5 or 1 234,5. The reader picks it. */
export type NumberStyle = 'auto' | 'comma-dot' | 'dot-comma' | 'space-comma'

// The grouping mark and the decimal mark of each fixed style. The space does not break, so a number stays on one line.
const MARKS: Record<Exclude<NumberStyle, 'auto'>, readonly [group: string, decimal: string]> = {
  'comma-dot': [',', '.'],
  'dot-comma': ['.', ','],
  'space-comma': ['\u00a0', ',']
}

/** The app's language, which Hermes writes on the page. Without one the system's language is used. */
export function language(): string | undefined {
  const lang = typeof document === 'undefined' ? '' : document.documentElement.lang
  try {
    return lang ? Intl.getCanonicalLocales(lang)[0] : undefined
  } catch {
    return undefined
  }
}

/**
 * 48250 as currency in USD → "$48,250"; 12.5 as percent → "12.5%". Follows the app's language, and a
 * `style` other than 'auto' replaces only the grouping mark and the decimal mark.
 */
export function formatNumber(value: number, kind: NumberKind = 'number', currency?: string, style: NumberStyle = 'auto'): string {
  const size = Math.abs(value)
  // Two decimals are plenty, unless that would round a small number away to zero.
  const digits: Intl.NumberFormatOptions = size > 0 && size < 0.01 ? { maximumSignificantDigits: 2 } : { maximumFractionDigits: 2 }
  // Some languages leave a four-digit number ungrouped. A reader who picked a grouping mark gets it.
  // TypeScript's list for this target knows only true and false here.
  const grouping: Intl.NumberFormatOptions = style === 'auto' ? {} : { useGrouping: 'always' as unknown as boolean }
  const whole = Number.isInteger(value)
  const format =
    kind === 'currency' && currency
      ? new Intl.NumberFormat(language(), { style: 'currency', currency, ...(whole ? { minimumFractionDigits: 0 } : {}), ...digits, ...grouping })
      : new Intl.NumberFormat(language(), { ...digits, ...grouping })
  return withMarks(format, value, style) + (kind === 'percent' ? '%' : '')
}

/** A number as `format` writes it, with the grouping mark and the decimal mark of a fixed `style` in place of its own. */
export function withMarks(format: Intl.NumberFormat, value: number, style: NumberStyle): string {
  if (style === 'auto') return format.format(value)
  const [group, decimal] = MARKS[style]
  return format
    .formatToParts(value)
    .map(part => (part.type === 'group' ? group : part.type === 'decimal' ? decimal : part.value))
    .join('')
}

/** The reader's number format for the board being drawn. A board sets it, and 'auto' applies outside one. */
export const NumberStyleContext = createContext<NumberStyle>('auto')

/** `formatNumber` with the reader's number format. A block's drawing calls this, so the choice reaches every number. */
/** The reader's number format, for a drawing that formats in a helper of its own. */
export const useNumberStyle = (): NumberStyle => useContext(NumberStyleContext)

export function useFormatNumber(): (value: number, kind?: NumberKind, currency?: string) => string {
  const style = useContext(NumberStyleContext)
  return useCallback((value, kind, currency) => formatNumber(value, kind, currency, style), [style])
}
