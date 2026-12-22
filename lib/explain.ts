// Convierte cada decisión del motor en texto. Todos los números salen del mismo cálculo.
import { contrast, toOklch } from './color'
import { TEXT_MIN, UI_MIN, worstContrast, type Mode, type Theme } from './theme'

/** Corta a dos decimales: 4,499 no puede mostrarse como 4,50. */
export const formatRatio = (ratio: number) => (Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2).replace('.', ',')

export type ModeExplanation = {
  changed: boolean
  textTitle: string
  textBody: string
  loss: string | null
  button: string
  border: string
}
export type Explanation = { headline: string; sub: string; light: ModeExplanation; dark: ModeExplanation }

const percent = (l: number) => Math.round(l * 100)

// Los cortes de "cuánto se nota" (5 y 12 puntos de luminosidad) son un criterio propio, no de WCAG.
function lossText(brand: string, variant: string, chromaReduced: boolean) {
  const from = toOklch(brand)
  const delta = Math.abs(toOklch(variant).l - from.l) * 100
  const direction = toOklch(variant).l < from.l ? 'oscuro' : 'claro'
  let text = `Lo que se pierde: casi nada. Es apenas más ${direction} que tu color.`
  if (delta >= 5) text = `Lo que se pierde: algo. Se ve más ${direction}, pero se sigue reconociendo.`
  if (delta >= 12) text = `Lo que se pierde: bastante. Es mucho más ${direction} y puede leerse como otro color. Por eso queda solo para texto.`
  if (direction === 'oscuro' && delta >= 12 && from.c > 0.08 && from.h > 70 && from.h < 115) text += ' Un amarillo oscurecido ya no se ve amarillo sino oliva.'
  if (chromaReduced) text += ' También baja la viveza, porque la pantalla no puede mostrar un color tan vivo con esa luminosidad.'
  return text
}

function explainMode(theme: Theme, mode: Mode): ModeExplanation {
  const { tokens, chromaReduced } = theme[mode]
  const { brand, on } = theme
  const variant = tokens['marca-texto']
  const changed = variant !== brand
  const now = formatRatio(worstContrast(brand, mode))

  const textBody = changed
    ? `Tu color da ${now}:1 como texto sobre el fondo menos favorable, y el texto pide ${formatRatio(TEXT_MIN)}:1. ${mode === 'light' ? 'Bajé' : 'Subí'} la luminosidad de ${percent(toOklch(brand).l)} a ${percent(toOklch(variant).l)}, sin cambiar el tono, y llega a ${formatRatio(worstContrast(variant, mode))}:1.`
    : `Llega a ${now}:1 sobre el fondo menos favorable y pide ${formatRatio(TEXT_MIN)}:1. No hace falta tocarlo, así que no lo toco.`

  const other = on === '#FFFFFF' ? '#14161A' : '#FFFFFF'
  let button = `Encima va texto ${on === '#FFFFFF' ? 'blanco' : on === '#000000' ? 'negro' : 'oscuro'}, que da ${formatRatio(contrast(on, brand))}:1. Con texto ${other === '#FFFFFF' ? 'blanco' : 'oscuro'} daría ${formatRatio(contrast(other, brand))}:1.`
  if (worstContrast(brand, mode) < 1.5) button += ' El botón casi no se distingue del fondo. WCAG no lo exige si el texto se lee, pero quizás quieras agregarle un borde.'

  const gray = formatRatio(worstContrast(tokens['borde-control'], mode))
  const brandUi = worstContrast(brand, mode)
  const border = `Un campo o una casilla no tienen texto propio que los identifique: su borde tiene que llegar a ${formatRatio(UI_MIN)}:1. ${
    brandUi < UI_MIN ? `Tu marca da ${formatRatio(brandUi)}:1, así que el borde usa un gris de ${gray}:1.` : `Uso un gris de ${gray}:1 para que marcada y sin marcar tengan el mismo contorno.`
  }`

  return {
    changed,
    textTitle: changed ? `Texto y enlaces: ${brand} pasa a ${variant}` : 'Texto y enlaces: tu color queda igual',
    textBody,
    loss: changed ? lossText(brand, variant, chromaReduced) : null,
    button,
    border,
  }
}

export function explain(theme: Theme): Explanation {
  const light = explainMode(theme, 'light')
  const dark = explainMode(theme, 'dark')
  const [ending, sub] =
    !light.changed && !dark.changed
      ? ['Y como texto, en los dos modos.', 'No hace falta ninguna variante. La marca queda igual en todos lados.']
      : !light.changed
        ? ['Como texto, solo en modo claro.', 'En modo oscuro hace falta una variante para texto y enlaces. La marca queda igual en todo lo demás.']
        : !dark.changed
          ? ['Como texto, solo en modo oscuro.', 'En modo claro hace falta una variante para texto y enlaces. La marca queda igual en todo lo demás.']
          : ['Como texto, no llega en ningún modo.', 'Hacen falta dos variantes para texto, una por modo. La marca queda igual en todo lo demás.']
  return { headline: `Tu color funciona de fondo. ${ending}`, sub, light, dark }
}
