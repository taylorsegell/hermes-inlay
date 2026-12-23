// Color sums shared by the palette check: contrast, a perceptual distance, and how a color looks
// with each common color-vision difference.

/** "#rrggbb" to linear-light red, green and blue between 0 and 1. */
export function toLinear(hex) {
  const found = /^#([0-9a-f]{6})$/i.exec(hex.trim())
  if (!found) throw new Error(`"${hex}" is not a six-digit hex color`)
  return [0, 2, 4].map(at => {
    const part = parseInt(found[1].slice(at, at + 2), 16) / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
}

export function luminance([r, g, b]) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The WCAG contrast ratio between two hex colors, from 1 to 21. */
export function contrast(a, b) {
  const [light, dark] = [luminance(toLinear(a)), luminance(toLinear(b))].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

/** Linear red, green and blue to OKLab. */
export function toOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ]
}

// Machado, Oliveira and Fernandes (2009), full strength, applied to linear red, green and blue.
export const VISION = {
  usual: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1]
  ],
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998]
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881]
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039]
  ]
}

function seenAs(hex, vision) {
  const rgb = toLinear(hex)
  return VISION[vision].map(row => Math.min(1, Math.max(0, row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2])))
}

/** How far apart two hex colors look with the given vision: OKLab distance times 100. */
export function distance(a, b, vision = 'usual') {
  const [x, y] = [toOklab(seenAs(a, vision)), toOklab(seenAs(b, vision))]
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}
