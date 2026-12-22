import { describe, expect, test } from 'vitest'
import { contrast, parseHex, toOklch, fromOklch } from '../lib/color'

describe('parseHex', () => {
  test.each([['#FFD600', '#FFD600'], ['ffd600', '#FFD600'], ['  #fd0 ', '#FFDD00']])('acepta %s', (input, out) => {
    expect(parseHex(input)).toBe(out)
  })
  test.each(['#FFD60', '#FFD6', 'amarillo', '', '#GGGGGG'])('rechaza "%s"', (input) => {
    expect(parseHex(input)).toBeNull()
  })
})

describe('contrast', () => {
  test('valores de referencia de WCAG', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5)
    expect(contrast('#FFFFFF', '#FFFFFF')).toBe(1)
    expect(contrast('#767676', '#FFFFFF')).toBeGreaterThanOrEqual(4.5)
    expect(contrast('#777777', '#FFFFFF')).toBeLessThan(4.5)
  })
})

describe('OKLCH', () => {
  test('ida y vuelta devuelve el mismo color', () => {
    for (const hex of ['#FFD600', '#1F5FE0', '#E5484D', '#000000', '#FFFFFF', '#7A7A7A']) {
      expect(fromOklch(toOklch(hex))).toEqual({ hex, chromaReduced: false })
    }
  })
  test('un color que la pantalla no puede mostrar pierde viveza, no tono', () => {
    const { l, h } = toOklch('#FFD600')
    const out = fromOklch({ l: 0.4, c: 0.3, h })
    expect(out.chromaReduced).toBe(true)
    expect(Math.abs(toOklch(out.hex).h - h)).toBeLessThan(3)
    expect(l).toBeGreaterThan(0.8)
  })
})
