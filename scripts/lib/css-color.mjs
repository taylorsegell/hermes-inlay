// Reads the color values a theme file may hold, and turns each into a six-digit hex color.
// Used by the contrast check. Hex and oklch() are understood, the two forms the themes use.

const toHex = parts =>
  `#${parts.map(part => Math.round(Math.min(1, Math.max(0, part)) * 255).toString(16).padStart(2, '0')).join('')}`

const encode = linear => (linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055)

/** oklch lightness (0 to 1), chroma and hue in degrees to hex. A color outside sRGB is clipped, as Chrome does. */
export function oklchToHex(lightness, chroma, hue) {
  const [a, b] = [chroma * Math.cos((hue * Math.PI) / 180), chroma * Math.sin((hue * Math.PI) / 180)]
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return toHex(
    [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ].map(encode)
  )
}

/** `share` of hex color `a` over hex color `b`, mixed in sRGB as `color-mix(in srgb, …)` does. */
export function mix(a, share, b) {
  const parts = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255)
  const [x, y] = [parts(a), parts(b)]
  return toHex(x.map((part, i) => part * share + y[i] * (1 - share)))
}

/** A solid CSS color as "#rrggbb". Throws on a form it does not know, and on a color that is not solid. */
export function parseColor(text) {
  const value = text.trim().toLowerCase()
  if (/^#[0-9a-f]{6}$/.test(value)) return value
  if (/^#[0-9a-f]{3}$/.test(value)) return `#${[...value.slice(1)].map(digit => digit + digit).join('')}`
  const found = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$/.exec(value)
  if (found) return oklchToHex(Number(found[1]) / (found[2] ? 100 : 1), Number(found[3]), Number(found[4]))
  throw new Error(`"${text.trim()}" is not a solid hex or oklch() color`)
}
