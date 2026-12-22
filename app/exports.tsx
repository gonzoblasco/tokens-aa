'use client'
import { useState } from 'react'
import { toCss, toDtcg } from '../lib/export'
import type { Mode, Theme } from '../lib/theme'

export function Exports({ theme }: { theme: Theme }) {
  const [status, setStatus] = useState('')
  const css = toCss(theme)

  async function copy() {
    try {
      await navigator.clipboard.writeText(css)
      setStatus(`CSS de ${theme.brand} copiado.`)
    } catch {
      setStatus('No se pudo copiar. Seleccioná el texto y copialo a mano.')
    }
  }

  function download(mode: Mode) {
    const url = URL.createObjectURL(new Blob([toDtcg(theme, mode)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${mode === 'light' ? 'claro' : 'oscuro'}.tokens.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section aria-labelledby="exportar" className="block">
      <h2 id="exportar">Llevate los tokens con su explicación</h2>
      <p className="lead">El motivo de cada ajuste viaja en el archivo, para quien lo lea dentro de un año.</p>
      <div className="exports">
        <div>
          <div className="export-head">
            <h3>Variables CSS</h3>
            <button type="button" onClick={copy}>Copiar CSS</button>
          </div>
          <p role="status" className="status">{status}</p>
          <pre role="region" aria-label="Variables CSS" tabIndex={0}>{css}</pre>
        </div>
        <div>
          <div className="export-head">
            <h3>JSON estándar (DTCG)</h3>
            <span>
              <button type="button" onClick={() => download('light')}>Descargar claro</button>
              <button type="button" onClick={() => download('dark')}>Descargar oscuro</button>
            </span>
          </div>
          <p className="status">Un archivo por modo. Abajo, el claro.</p>
          <pre role="region" aria-label="JSON de tokens del modo claro" tabIndex={0}>{toDtcg(theme, 'light')}</pre>
        </div>
      </div>
    </section>
  )
}
