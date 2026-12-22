import { defineConfig, parse } from '@terrazzo/parser'
import { describe, expect, test } from 'vitest'
import { explain, formatRatio } from '../lib/explain'
import { toCss, toDtcg } from '../lib/export'
import { buildTheme, worstContrast } from '../lib/theme'

const yellow = buildTheme('#FFD600')

describe('explicación', () => {
  test('los decimales se cortan, no se redondean', () => {
    expect(formatRatio(4.499)).toBe('4,49')
    expect(formatRatio(4.5)).toBe('4,50')
  })
  test('cita los mismos números que calcula el motor', () => {
    const { light } = explain(yellow)
    expect(light.textTitle).toBe('Texto y enlaces: #FFD600 pasa a #856F00')
    expect(light.textBody).toContain(`da ${formatRatio(worstContrast('#FFD600', 'light'))}:1`)
    expect(light.textBody).toContain(`llega a ${formatRatio(worstContrast('#856F00', 'light'))}:1`)
    expect(light.textBody).toContain('de 88 a 55')
  })
  test('avisa la pérdida de un amarillo oscurecido', () => {
    expect(explain(yellow).light.loss).toContain('oliva')
    expect(explain(yellow).light.loss).toContain('viveza')
  })
  test('si no cambia nada, no inventa una pérdida', () => {
    const { dark } = explain(yellow)
    expect(dark.changed).toBe(false)
    expect(dark.loss).toBeNull()
  })
  test.each([
    ['#FFD600', 'Como texto, solo en modo oscuro.'],
    ['#1F5FE0', 'Como texto, solo en modo claro.'],
    ['#E5484D', 'Como texto, no llega en ningún modo.'],
    ['#7A7A7A', 'Como texto, no llega en ningún modo.'],
  ])('titular de %s', (brand, ending) => {
    expect(explain(buildTheme(brand)).headline).toBe(`Tu color funciona de fondo. ${ending}`)
  })
  test('avisa cuando el botón casi no se distingue del fondo', () => {
    expect(explain(buildTheme('#FFFFFF')).light.button).toContain('casi no se distingue')
    expect(explain(yellow).dark.button).not.toContain('casi no se distingue')
  })
})

async function problems(json: string) {
  const config = defineConfig({}, { cwd: new URL('file:///tmp/') })
  try {
    const { tokens } = await parse([{ filename: new URL('file:///tmp/t.tokens.json'), src: json }], { config })
    return { count: Object.keys(tokens).length, error: null }
  } catch (e) {
    return { count: 0, error: String(e) }
  }
}

describe('exportación', () => {
  test('el CSS trae los dos modos con todos los tokens y el motivo del ajuste', () => {
    const css = toCss(yellow)
    expect(css).toContain(':root {')
    expect(css).toContain('[data-theme="dark"] {')
    expect(css.match(/--marca-texto:/g)).toHaveLength(2)
    expect(css.match(/--fondo:/g)).toHaveLength(2)
    expect(css).toContain('/* La marca daba 1,29:1 como texto; esta da 4,50:1 */')
  })
  test.each(['light', 'dark'] as const)('el JSON %s pasa un validador DTCG independiente', async (mode) => {
    expect(await problems(toDtcg(yellow, mode))).toEqual({ count: 9, error: null })
  })
  test('control negativo: el validador rechaza un color mal formado', async () => {
    const bad = toDtcg(yellow, 'light').replace('"colorSpace": "srgb"', '"colorSpace": "no-existe"')
    expect((await problems(bad)).error).not.toBeNull()
  })
})
