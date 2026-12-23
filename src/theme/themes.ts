/** Every theme a reader can pick, by the name saved with the choice. `hermes` sets nothing and follows the app. */
export const THEMES = [
  'hermes',
  'ocean-breeze',
  'lavender',
  'claymorphism',
  'dark-matter',
  'graphite',
  'solar-dusk',
  'sage-garden',
  'mono',
  'northern-lights',
  'classic-corporate',
  'mono-bold',
  'deep-tech'
] as const

export type ThemeId = (typeof THEMES)[number]

/** The name a reader sees for each theme. */
export const THEME_NAMES: Record<ThemeId, string> = {
  hermes: 'Hermes',
  'ocean-breeze': 'Ocean Breeze',
  lavender: 'Lavender',
  claymorphism: 'Claymorphism',
  'dark-matter': 'Dark Matter',
  graphite: 'Graphite',
  'solar-dusk': 'Solar Dusk',
  'sage-garden': 'Sage Garden',
  mono: 'Mono',
  'northern-lights': 'Northern Lights',
  'classic-corporate': 'Classic Corporate',
  'mono-bold': 'Mono Bold',
  'deep-tech': 'Deep Tech'
}

/** One line on each theme, shown under its name in the theme picker. */
export const THEME_NOTES: Record<ThemeId, string> = {
  hermes: 'Follows the Hermes app theme',
  'ocean-breeze': 'Fresh green on white or slate',
  lavender: 'Soft purple with small corners',
  claymorphism: 'Rounded, with soft deep shadows',
  'dark-matter': 'Monospaced, with burnt orange',
  graphite: 'Neutral greys and no color',
  'solar-dusk': 'Warm cream and amber',
  'sage-garden': 'Muted sage green, calm and quiet',
  mono: 'Monospaced, square and grey',
  'northern-lights': 'Aurora green on white or grey',
  'classic-corporate': 'Business blue, wide round corners',
  'mono-bold': 'Black and white, full contrast',
  'deep-tech': 'Deep green on white or near-black'
}
