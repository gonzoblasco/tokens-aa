'use client'
import { useMemo, useState } from 'react'
import { parseHex } from '../lib/color'
import { explain } from '../lib/explain'
import { buildTheme, checksFor } from '../lib/theme'
import { BrandHeader } from './brand-header'
import { ContrastTable } from './contrast-table'
import { Exports } from './exports'
import { ModePanel } from './mode-panel'

export default function Page() {
  // La marca cambia solo con un color válido: un error de tipeo conserva el último resultado.
  const [brand, setBrand] = useState('#FFD600')
  const theme = useMemo(() => buildTheme(parseHex(brand)!), [brand])
  const text = explain(theme)

  return (
    <main>
      <BrandHeader theme={theme} headline={text.headline} sub={text.sub} onBrand={setBrand} />
      <div className="modes">
        <ModePanel theme={theme} mode="light" text={text.light} />
        <ModePanel theme={theme} mode="dark" text={text.dark} />
      </div>
      <ContrastTable light={checksFor(theme, 'light')} dark={checksFor(theme, 'dark')} />
      <Exports theme={theme} />
    </main>
  )
}
