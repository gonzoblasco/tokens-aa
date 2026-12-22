'use client'
import { useState, type CSSProperties, type FormEvent } from 'react'
import { parseHex } from '../lib/color'
import type { Theme } from '../lib/theme'

const EXAMPLES = [['Amarillo', '#FFD600'], ['Azul', '#1F5FE0'], ['Rojo', '#E5484D']]

type Props = { theme: Theme; headline: string; sub: string; onBrand: (hex: string) => void }

export function BrandHeader({ theme, headline, sub, onBrand }: Props) {
  const [draft, setDraft] = useState(theme.brand)
  const [error, setError] = useState(false)

  function change(value: string) {
    setDraft(value)
    setError(false)
    // Con 6 dígitos se aplica al escribir. La forma corta espera a Enter, para no saltar a mitad de tipeo.
    const hex = parseHex(value)
    if (hex && value.trim().replace('#', '').length === 6) onBrand(hex)
  }

  function commit(event?: FormEvent) {
    event?.preventDefault()
    const hex = parseHex(draft)
    setError(!hex)
    if (!hex) return
    setDraft(hex)
    onBrand(hex)
  }

  return (
    <header className="brand" style={{ '--brand': theme.brand, '--on': theme.on } as CSSProperties}>
      <div className="brand-controls">
        <form onSubmit={commit} noValidate>
          <label htmlFor="hex">Color de marca</label>
          <input id="hex" type="text" value={draft} spellCheck={false} autoComplete="off" aria-invalid={error} aria-describedby={error ? 'hex-error' : undefined} onChange={(e) => change(e.target.value)} onBlur={() => commit()} />
          <p id="hex-error" role="alert" className="error">
            {error ? `No entiendo ese color. Escribilo en hexadecimal, por ejemplo #FFD600. Abajo sigue el resultado de ${theme.brand}.` : ''}
          </p>
        </form>
        <div role="group" aria-label="Colores de ejemplo" className="examples">
          <span>Probá con</span>
          {EXAMPLES.map(([name, hex]) => (
            <button key={hex} type="button" aria-pressed={theme.brand === hex} onClick={() => { setDraft(hex); setError(false); onBrand(hex) }}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <h1 aria-live="polite">{headline}</h1>
      <p className="sub">{sub}</p>
    </header>
  )
}
