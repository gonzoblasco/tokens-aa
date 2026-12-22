import { formatRatio } from '../lib/explain'
import type { Check } from '../lib/theme'

export function ContrastTable({ light, dark }: { light: Check[]; dark: Check[] }) {
  return (
    <section aria-labelledby="pares" className="block">
      <h2 id="pares">Contraste de cada par</h2>
      <p className="lead">Medido contra el fondo menos favorable de cada modo. Los decimales se cortan, no se redondean: 4,499 no llega a 4,5.</p>
      <div className="table-scroll" role="region" aria-label="Tabla de contraste, se puede desplazar" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Token</th><th scope="col">Dónde se usa</th>
              <th scope="col" className="num">Mínimo</th><th scope="col" className="num">Claro</th><th scope="col" className="num">Oscuro</th>
            </tr>
          </thead>
          <tbody>
            {light.map((check, i) => (
              <tr key={check.id}>
                <th scope="row">{check.name}</th><td>{check.usage}</td>
                <td className="num">{formatRatio(check.min)}</td>
                <td className="num strong">{formatRatio(check.ratio)}</td>
                <td className="num strong">{formatRatio(dark[i].ratio)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">Esto comprueba los colores, no tu página. WCAG se cumple en la página terminada, con su teclado, sus textos y su estructura.</p>
    </section>
  )
}
