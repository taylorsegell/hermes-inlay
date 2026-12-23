export const THEME_FOLDER: string
export const MODE_ATTRIBUTE: string
type Values = Record<string, string>
export function themeCss(id: string, modes: { light: Values; dark: Values }): string
export function readRules(css: string): { selector: string; media: string; values: Values }[]
export function readTheme(css: string): { id: string; light: Values; dark: Values; fallback: Values }
