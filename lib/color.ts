// Contraste según WCAG 2.2 y conversión a OKLCH (tono, viveza y luminosidad por separado).

export type Oklch = { l: number; c: number; h: number }

export function parseHex(input: string): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim())
  if (!m) return null
  const d = m[1].length === 3 ? [...m[1]].map((x) => x + x).join('') : m[1]
  return `#${d.toUpperCase()}`
}

export const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

export function toOklch(hex: string): Oklch {
  const [r, g, b] = channels(hex).map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { l: L, c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 }
}

function linearRgb({ l: L, c, h }: Oklch) {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

const fits = (color: Oklch) => linearRgb(color).every((v) => v >= -1e-4 && v <= 1.0001)

/** Si la pantalla no puede mostrar el color, baja la viveza (nunca el tono) hasta que pueda. */
export function fromOklch(color: Oklch): { hex: string; chromaReduced: boolean } {
  let c = color.c
  const chromaReduced = !fits(color)
  if (chromaReduced) {
    let [low, high] = [0, color.c]
    for (let i = 0; i < 40; i++) {
      const mid = (low + high) / 2
      if (fits({ ...color, c: mid })) low = mid
      else high = mid
    }
    c = low
  }
  const hex = linearRgb({ ...color, c })
    .map((v) => Math.round(Math.min(1, Math.max(0, toGamma(Math.max(0, v)))) * 255))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
  return { hex: `#${hex.toUpperCase()}`, chromaReduced }
}
