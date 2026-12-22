// Decide los tokens de cada modo. La marca se conserva como fondo; el texto usa una
// variante solo cuando la marca no llega al mínimo.
import { contrast, fromOklch, toOklch } from './color'

export const TEXT_MIN = 4.5
export const UI_MIN = 3
const INK = '#14161A'

export type Mode = 'light' | 'dark'
export const MODES = {
  light: { backgrounds: ['#FFFFFF', '#F4F5F7'], fondo: '#FFFFFF', superficie: '#F4F5F7', texto: INK, secundario: '#555B66', borde: '#7C8290', direction: -1 },
  dark: { backgrounds: ['#14161A', '#1E2127'], fondo: '#14161A', superficie: '#1E2127', texto: '#F1F2F4', secundario: '#AAB0BB', borde: '#737A88', direction: 1 },
} as const

export type TokenName = 'fondo' | 'superficie' | 'texto' | 'texto-secundario' | 'marca' | 'sobre-marca' | 'marca-texto' | 'borde-control' | 'foco'
export type ModeTheme = { tokens: Record<TokenName, string>; chromaReduced: boolean }
export type Theme = { brand: string; on: string; light: ModeTheme; dark: ModeTheme }
export type Check = { id: TokenName; name: string; usage: string; min: number; ratio: number }

export const worstContrast = (color: string, mode: Mode) =>
  Math.min(...MODES[mode].backgrounds.map((bg) => contrast(color, bg)))

function onColor(brand: string) {
  const best = contrast(INK, brand) >= contrast('#FFFFFF', brand) ? INK : '#FFFFFF'
  return contrast(best, brand) >= TEXT_MIN ? best : '#000000'
}

/** Mueve la luminosidad de a 0,001 y para en el primer color que cumple: el cambio más chico. */
function textVariant(brand: string, mode: Mode) {
  if (worstContrast(brand, mode) >= TEXT_MIN) return { hex: brand, chromaReduced: false }
  const { l, c, h } = toOklch(brand)
  for (let i = 1; i <= 1000; i++) {
    const next = Math.min(1, Math.max(0, l + MODES[mode].direction * i * 0.001))
    const color = fromOklch({ l: next, c, h })
    if (worstContrast(color.hex, mode) >= TEXT_MIN) return color
  }
  throw new Error(`No hay variante de ${brand} que llegue a ${TEXT_MIN}:1`)
}

function modeTheme(brand: string, on: string, mode: Mode): ModeTheme {
  const m = MODES[mode]
  const variant = textVariant(brand, mode)
  return {
    chromaReduced: variant.chromaReduced,
    tokens: {
      fondo: m.fondo, superficie: m.superficie, texto: m.texto, 'texto-secundario': m.secundario,
      marca: brand, 'sobre-marca': on, 'marca-texto': variant.hex, 'borde-control': m.borde, foco: variant.hex,
    },
  }
}

/** `brand` tiene que venir normalizado por `parseHex`. */
export function buildTheme(brand: string): Theme {
  const on = onColor(brand)
  return { brand, on, light: modeTheme(brand, on, 'light'), dark: modeTheme(brand, on, 'dark') }
}

export function checksFor(theme: Theme, mode: Mode): Check[] {
  const t = theme[mode].tokens
  const check = (id: TokenName, name: string, usage: string, min: number, ratio = worstContrast(t[id], mode)) => ({ id, name, usage, min, ratio })
  return [
    check('texto', 'Texto', 'Títulos y párrafos', TEXT_MIN),
    check('texto-secundario', 'Texto secundario', 'Ayudas y ejemplos dentro de campos', TEXT_MIN),
    check('sobre-marca', 'Sobre marca', 'Texto del botón principal', TEXT_MIN, contrast(t['sobre-marca'], t.marca)),
    check('marca-texto', 'Marca para texto', 'Enlaces y botón secundario', TEXT_MIN),
    check('borde-control', 'Borde de control', 'Campos y casillas', UI_MIN),
    check('foco', 'Foco', 'Anillo alrededor del control activo', UI_MIN),
  ]
}
