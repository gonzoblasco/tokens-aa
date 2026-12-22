import type { ReactNode } from 'react'
import '@fontsource/atkinson-hyperlegible-next/400.css'
import '@fontsource/atkinson-hyperlegible-next/700.css'
import './globals.css'

export const metadata = {
  title: 'Tokens AA explicados',
  description: 'De tu color de marca a tokens claro y oscuro con contraste AA, y el motivo de cada ajuste.',
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  )
}
