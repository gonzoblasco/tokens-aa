import type { CSSProperties } from 'react'
import { fromOklch, toOklch } from '../lib/color'
import type { ModeExplanation } from '../lib/explain'
import { TEXT_MIN, worstContrast, type Mode, type Theme } from '../lib/theme'

export function ModePanel({ theme, mode, text }: { theme: Theme; mode: Mode; text: ModeExplanation }) {
  const name = mode === 'light' ? 'claro' : 'oscuro'
  const vars = Object.fromEntries(Object.entries(theme[mode].tokens).map(([k, v]) => [`--${k}`, v]))
  return (
    <section aria-labelledby={`modo-${mode}`} className="mode" style={vars as CSSProperties}>
      <h2 id={`modo-${mode}`}>Modo {name}</h2>
      <div className="demo">
        <div>
          <p className="demo-title">Creá tu cuenta</p>
          <p className="muted">Te mandamos un enlace para entrar.</p>
        </div>
        <div className="field">
          <label htmlFor={`mail-${mode}`}>Correo</label>
          <input id={`mail-${mode}`} type="email" autoComplete="off" placeholder="nombre@ejemplo.com" />
        </div>
        <label className="check">
          <input type="checkbox" defaultChecked />
          <span>Quiero recibir novedades</span>
        </label>
        <div className="actions">
          <button type="button" className="primary">Crear cuenta</button>
          <button type="button" className="secondary">Ya tengo cuenta</button>
          <a href={`#modo-${mode}`}>Ver condiciones</a>
        </div>
      </div>

      <div>
        <h3>{text.textTitle}</h3>
        <p>{text.textBody}</p>
        {text.loss && <p>{text.loss}</p>}
        <Scale theme={theme} mode={mode} />
      </div>
      <div>
        <h3>Botón principal: tu marca no cambia</h3>
        <p>{text.button}</p>
      </div>
      <div>
        <h3>Bordes: un gris, no tu marca</h3>
        <p>{text.border}</p>
      </div>
    </section>
  )
}

/** El mismo tono de oscuro a claro: las barras altas sirven como texto en este modo. */
function Scale({ theme, mode }: { theme: Theme; mode: Mode }) {
  const { c, h, l } = toOklch(theme.brand)
  const variant = theme[mode].tokens['marca-texto']
  // translateX proporcional: la etiqueta nunca se sale, aunque la marca sea casi blanca o negra.
  const at = (value: number): CSSProperties => ({ left: `${value * 100}%`, transform: `translateX(-${value * 100}%)` })
  return (
    <div className="scale">
      <div className="scale-label"><span style={at(l)}>Tu marca</span></div>
      <div role="img" aria-label={`Escala de tu color del más oscuro al más claro. Las barras altas llegan a 4,5 a 1 como texto en este modo.`} className="swatches">
        {Array.from({ length: 40 }, (_, i) => {
          const { hex } = fromOklch({ l: (i + 0.5) / 40, c, h })
          return <span key={i} style={{ background: hex, height: worstContrast(hex, mode) >= TEXT_MIN ? 44 : 16 }} />
        })}
      </div>
      <div className="scale-label">{variant !== theme.brand && <span style={at(toOklch(variant).l)}>Variante para texto</span>}</div>
      <p className="muted small">Las barras altas se leen como texto; las bajas, no. Usá Tab en el ejemplo de arriba para ver el anillo de foco.</p>
    </div>
  )
}
