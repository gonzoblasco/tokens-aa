import { channels } from './color'
import { formatRatio } from './explain'
import { worstContrast, type Mode, type Theme, type TokenName } from './theme'

function reason(theme: Theme, mode: Mode, name: TokenName): string | null {
  const value = theme[mode].tokens[name]
  if (name !== 'marca-texto' && name !== 'foco') return null
  if (value === theme.brand) return `Igual a la marca: ya da ${formatRatio(worstContrast(value, mode))}:1 como texto`
  return `La marca daba ${formatRatio(worstContrast(theme.brand, mode))}:1 como texto; esta da ${formatRatio(worstContrast(value, mode))}:1`
}

const entries = (theme: Theme, mode: Mode) => Object.entries(theme[mode].tokens) as [TokenName, string][]

export function toCss(theme: Theme) {
  const block = (selector: string, mode: Mode) => {
    const lines = entries(theme, mode).flatMap(([name, value]) => {
      const why = name === 'marca-texto' ? reason(theme, mode, name) : null
      return [...(why ? [`  /* ${why} */`] : []), `  --${name}: ${value};`]
    })
    return [`${selector} {`, ...lines, '}'].join('\n')
  }
  return `${block(':root', 'light')}\n\n${block('[data-theme="dark"]', 'dark')}\n`
}

/** Un archivo por modo, en el formato de color DTCG 2025.10. */
export function toDtcg(theme: Theme, mode: Mode) {
  const tokens = entries(theme, mode).map(([name, value]) => {
    const why = reason(theme, mode, name)
    return [name, {
      $type: 'color',
      ...(why ? { $description: why } : {}),
      $value: { colorSpace: 'srgb', components: channels(value).map((v) => Number(v.toFixed(4))), hex: value.toLowerCase() },
    }]
  })
  return `${JSON.stringify(Object.fromEntries(tokens), null, 2)}\n`
}
