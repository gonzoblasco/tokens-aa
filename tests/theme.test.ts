import { describe, expect, test } from 'vitest'
import { contrast, fromOklch, toOklch } from '../lib/color'
import { buildTheme, checksFor, MODES, type Theme } from '../lib/theme'

const levels = Array.from({ length: 16 }, (_, i) => (i * 17).toString(16).padStart(2, '0'))
const allBrands = levels.flatMap((r) => levels.flatMap((g) => levels.map((b) => `#${r}${g}${b}`.toUpperCase())))
const failing = (theme: Theme) =>
  (['light', 'dark'] as const).flatMap((mode) => checksFor(theme, mode).filter((c) => c.ratio < c.min))

describe('casos conocidos', () => {
  test.each([
    ['#FFD600', '#14161A', '#856F00', '#FFD600'],
    ['#1F5FE0', '#FFFFFF', '#1F5FE0', '#4282FF'],
    ['#E5484D', '#14161A', '#D1343D', '#ED5053'],
  ])('%s', (brand, on, lightText, darkText) => {
    const t = buildTheme(brand)
    expect([t.on, t.light.tokens['marca-texto'], t.dark.tokens['marca-texto']]).toEqual([on, lightText, darkText])
  })
})

describe('barrido de 4096 marcas', () => {
  const themes = allBrands.map(buildTheme)
  test('todo par exportado llega a su mínimo', () => {
    expect(themes).toHaveLength(4096)
    expect(themes.flatMap(failing)).toEqual([])
  })
  test('la marca no se toca si ya cumple', () => {
    for (const t of themes) {
      for (const mode of ['light', 'dark'] as const) {
        const passes = MODES[mode].backgrounds.every((bg) => contrast(t.brand, bg) >= 4.5)
        expect(t[mode].tokens['marca-texto'] === t.brand).toBe(passes)
      }
    }
  })
})

test('control negativo: un token que no llega se detecta', () => {
  const t = buildTheme('#FFD600')
  t.light.tokens['marca-texto'] = '#FFD600'
  expect(failing(t).map((c) => c.id)).toContain('marca-texto')
})

test.each(['#FFD600', '#E5484D', '#00C2A8', '#0B1F4B'])('el cambio de %s es el mínimo', (brand) => {
  const { l, c, h } = toOklch(brand)
  const t = buildTheme(brand)
  for (const [mode, dir] of [['light', -1], ['dark', 1]] as const) {
    const variant = t[mode].tokens['marca-texto']
    if (variant === brand) continue
    let steps = 0
    for (let i = 1; i < 1000; i++) {
      const hex = fromOklch({ l: l + dir * i * 0.001, c, h }).hex
      if (hex === variant) break
      steps++
      expect(MODES[mode].backgrounds.every((bg) => contrast(hex, bg) >= 4.5)).toBe(false)
    }
    expect(steps).toBeLessThan(999)
  }
})

test('el mismo color da siempre el mismo resultado', () => {
  expect(JSON.stringify(buildTheme('#00C2A8'))).toBe(JSON.stringify(buildTheme('#00C2A8')))
})
